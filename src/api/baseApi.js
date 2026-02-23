// ** Axios
import axios from 'axios'
import secureLocalStorage from 'react-secure-storage'

// ** Constants
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL
const LOGIN_API_URL = '/auth/login'
const BASE_PATH =
  typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_BASEPATH ? process.env.NEXT_PUBLIC_BASEPATH : ''
const NETWORK_ERROR_MESSAGE = '네트워크가 원활하지 않아 사용자 요청을 완료하지 못했습니다. 잠시 후 다시 시도해주세요.'
const NETWORK_ERROR_TOAST_ID = 'network-error'

// 로그인 관련 에러 코드 (컴포넌트에서 처리)
const LOGIN_ERROR_CODES = [
  'LOGIN_ID_NOT_FOUND',
  'FAIL_TO_LOGIN',
  'LOCKED_ACCOUNT',
  'IS_NOT_LOGIN_PAGE',
  'UNAUTHORIZED_ACCESS_IP',
  'INVALID_OTP_REQUEST',

  // TODO : 아래부터 연동 작업 필요
  'NEED_OTP_AUTHENTICATION',
  'NEED_OTP_EMAIL_CONFIRM',
  'NEED_OTP_AUTHY_RESISTER',
  'DUPLICATION_ACCESS_EXCEPTION',
  'ACCOUNTS_PASSWORD_EXPIRED'
]

const LOGIN_ERROR_CODE_NUMBERS = [6006] // DUPLICATION_ACCESS_EXCEPTION

// 구형 로그인 예외 코드
const LEGACY_LOGIN_EXCEPTION_CODES = [-2021, -4, -8, -9, -10, -11]

// ============================================
// 유틸리티 함수
// ============================================

/**
 * JSON 파싱 헬퍼
 */
const parseJSON = data => {
  try {
    return JSON.parse(data)
  } catch {
    return data
  }
}

/**
 * 로그인 페이지 경로 (basePath 반영)
 */
const getLoginPath = () => `${BASE_PATH}/login`.replace(/\/+/g, '/')

/**
 * 로그인 페이지로 리다이렉트
 */
const redirectToLogin = () => {
  if (typeof window !== 'undefined' && window.location.pathname !== getLoginPath()) {
    window.location.href = getLoginPath()
  }
}

/**
 * 에러 코드 추출 (구형/신규 구조 모두 지원)
 */
const extractErrorInfo = data => {
  if (data?.error) {
    // 구조: { error: { code, message, data } }
    return {
      code: data.error.code,
      message: data.error.message,
      data: data.error.data || data.data
    }
  }

  if (data?.code !== undefined) {
    // 구조: { code, message, data }
    return {
      code: data.code,
      message: data.message,
      data: data.data
    }
  }

  return { code: null, message: null, data: null }
}

/**
 * 로컬 스토리지에서 토큰 제거
 */
const clearTokens = () => {
  secureLocalStorage.removeItem('token')
  secureLocalStorage.removeItem('refreshToken')
  secureLocalStorage.setItem('isAuthorized', 'false')
}

/**
 * 로그아웃 처리 (서버 API 호출)
 */
const handleLogout = async () => {
  try {
    const { default: api } = await import('./api')

    await api.auth().logout({})
  } catch (error) {
    // 로그아웃 API 실패해도 무시
  } finally {
    clearTokens()
    redirectToLogin()
  }
}

/**
 * 강제 로그아웃 처리 (서버 API 호출 없이)
 */
const handleForceLogout = () => {
  clearTokens()
  redirectToLogin()
}

// ============================================
// Axios 인스턴스 생성
// ============================================

/**
 * 공통 axios 인스턴스 생성
 */
const createAxiosInstance = (contentType = 'application/json') => {
  const initialToken = secureLocalStorage.getItem('token') || null

  return axios.create({
    baseURL: API_BASE_URL,
    timeout: 5000,
    headers: {
      ...(initialToken && { token: initialToken }),
      'x-requested-with': 'XMLHttpRequest',
      'Content-Type': contentType
    },
    transformResponse: [parseJSON]
  })
}

// 1. 인증 불필요한 요청 (로그인, 회원가입)
const noAuthRequest = createAxiosInstance()

// 2. 인증 필요한 요청 (일반 API)
const authRequest = createAxiosInstance()

// 3. 인증 필요한 멀티파트 요청 (파일 업로드)
const authMultiPartRequest = createAxiosInstance('multipart/form-data')

// ============================================
// Request 인터셉터
// ============================================

/**
 * Refresh Token 설정 (noAuthRequest 전용)
 */
noAuthRequest.interceptors.request.use(config => {
  const isRefreshApi = config.url?.includes('auth/v2/refresh') || config.url?.includes('auth/v2/access')

  if (isRefreshApi) {
    const refreshToken = secureLocalStorage.getItem('refreshToken')

    if (refreshToken) {
      config.headers.token = refreshToken
    }
  }

  return config
})

/**
 * Access Token 설정 (authRequest, authMultiPartRequest)
 */
const setupAuthToken = instance => {
  instance.interceptors.request.use(config => {
    // 로그아웃 API는 토큰 미사용
    if (config.url?.includes('logout')) {
      return config
    }

    // 1. axios 인스턴스 기본 헤더에 저장된 원본 토큰 우선 사용
    let token = config.headers.token

    // 2. 기본 헤더에 없으면 secureLocalStorage에서 가져오기 (fallback)
    if (!token) {
      token = secureLocalStorage.getItem('token')
    }

    if (token) {
      // Authorization 헤더에 Bearer 토큰 형식으로 포함
      config.headers.Authorization = `Bearer ${token}`

      // 기존 token 헤더도 유지 (하위 호환성)
      config.headers.token = token
    } else {
      delete config.headers.Authorization
      delete config.headers.token
    }

    return config
  })
}

setupAuthToken(authRequest)
setupAuthToken(authMultiPartRequest)

// ============================================
// Response 인터셉터
// ============================================

/**
 * 성공 응답 처리
 */
const handleSuccessResponse = response => {
  // code가 2000이 아니면 에러로 처리
  if (response.data?.code && response.data.code !== 2000) {
    const error = new Error(response.data.msg)

    error.response = {
      data: response.data,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      config: response.config
    }

    return Promise.reject(error)
  }

  return response
}

/**
 * 에러 응답 처리
 */
const handleErrorResponse = error => {
  try {
    // 1. 로그인 API는 컴포넌트에서 처리 (early return)
    if (error.response?.config?.url?.includes(LOGIN_API_URL)) {
      return Promise.reject(error.response.data || error)
    }

    // 2. 네트워크 에러 처리 (토스트로 노출 — alert 대신)
    if (!error.response) {
      const isNetworkError = error.toString().includes('Network Error') || error.message?.includes('Network')

      console.log('isNetworkError error :', error)
      if (isNetworkError && typeof window !== 'undefined') {
        console.warn('Network error:', NETWORK_ERROR_MESSAGE)
        import('@/utils/toast').then(({ default: toast }) =>
          toast.error(NETWORK_ERROR_MESSAGE, { duration: 5000, id: NETWORK_ERROR_TOAST_ID })
        )
      }

      return Promise.reject(error)
    }

    const { data, status } = error.response
    const token = secureLocalStorage.getItem('token')
    const errorInfo = extractErrorInfo(data)

    // 3. 구형 에러 구조 처리
    if (!data.error && data.code !== undefined) {
      const { code, message } = errorInfo

      // 구형 로그인 예외 코드
      if (LEGACY_LOGIN_EXCEPTION_CODES.includes(code) && message && typeof window !== 'undefined') {
        console.log('Login exception:', message)
        alert(message)
      }

      // 네트워크 에러 코드 (토스트로 노출, 동일 id로 중복 노출 방지)
      if (code === -502 && typeof window !== 'undefined') {
        console.warn('Network error:', NETWORK_ERROR_MESSAGE)
        import('@/utils/toast').then(({ default: toast }) =>
          toast.error(NETWORK_ERROR_MESSAGE, { duration: 5000, id: NETWORK_ERROR_TOAST_ID })
        )
      }

      return Promise.reject(error)
    }

    // 4. 신규 에러 구조 처리
    if (data.error) {
      const { code: errorCode } = errorInfo

      // 로그인 관련 에러는 컴포넌트에서 처리 (early return)
      if (LOGIN_ERROR_CODES.includes(errorCode) || LOGIN_ERROR_CODE_NUMBERS.includes(errorCode)) {
        return Promise.reject(data.error || errorInfo)
      }

      // 5. 401 인증 에러 처리
      if (status === 401 && token) {
        const isForceLogout =
          errorCode === 'DUPLICATION_LOGIN_EXCEPTION' || errorCode === 'TOKEN_EXPIRED' || errorCode === 4001

        if (isForceLogout) {
          handleForceLogout()
        } else {
          handleLogout()
        }

        return Promise.reject(error)
      }

      // 6. 403 권한 에러 처리
      if (status === 403 && token) {
        clearTokens()
        redirectToLogin()

        return Promise.reject(error)
      }

      // 그 외 에러는 그대로 reject
      return Promise.reject(data.error || error)
    }

    // 알 수 없는 에러 구조
    return Promise.reject(error)
  } catch (e) {
    console.log('Interceptor error:', e)

    return Promise.reject(error)
  }
}

/**
 * 공통 인터셉터 설정
 */
// Vue2 프로젝트처럼 성공의 응답은 생성된 그대로 리턴하게 변경함 (그래야지 여러가지 응답 버전에 맞게 API 호출한 곳에서 각자 처리 가능)
const setupResponseInterceptors = instance => {
  instance.interceptors.response.use(config => {
    return config
  }, handleErrorResponse)
}

setupResponseInterceptors(noAuthRequest)
setupResponseInterceptors(authRequest)
setupResponseInterceptors(authMultiPartRequest)

// ============================================
// Export
// ============================================

export { authRequest, noAuthRequest, authMultiPartRequest }

// 토큰 갱신 유틸리티
let token = secureLocalStorage.getItem('token') || null

const baseApiClient = {
  recreateRequest(nextToken) {
    token = nextToken
    authRequest.defaults.headers.token = nextToken
    authMultiPartRequest.defaults.headers.token = nextToken
  },
  tokenUpdate(nextToken) {
    this.recreateRequest(nextToken)
  },
  authRequest,
  noAuthRequest,
  authMultiPartRequest
}

export default baseApiClient
