// ** Axios
import axios from 'axios'
import { jwtDecode } from 'jwt-decode'
import { store } from '@/store'

// ** Third Party Imports
import secureLocalStorage from 'react-secure-storage'

// ** 환경 변수에서 API URL 가져오기
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL

// ** 초기 토큰 값: localStorage에서 가져오기
const initialToken = secureLocalStorage.getItem('token') || null
let token = initialToken

//* 1. 인증이 필요없는 호출
/*
- 용도: 로그인, 회원가입
- 특징: 토큰 없이 호출 (단, refresh API는 refreshToken 사용)
*/
const noAuthRequest = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    'x-requested-with': 'XMLHttpRequest',
    'Content-Type': 'application/json'
  },
  transformResponse: [
    data => {
      try {
        return JSON.parse(data)
      } catch (error) {
        return data
      }
    }
  ]
})

/* noAuthRequest 인터셉터: refresh API 호출 시 refreshToken 사용 */
noAuthRequest.interceptors.request.use(config => {
  // 토큰 갱신 API는 refreshToken 사용
  if (config.url.includes('auth/v2/refresh') || config.url.includes('auth/v2/access')) {
    const refreshToken = secureLocalStorage.getItem('refreshToken')
    if (refreshToken) {
      config.headers.token = refreshToken
    }
  }

  return config
})

//* 2. 인증이 필요한 호출
/*
- 용도: 사용자 정보 조회, 데이터 CRUD 등
- 특징: 헤더에 토큰 추가
*/
let authRequest = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    ...(token && { token }),
    'x-requested-with': 'XMLHttpRequest',
    'Content-Type': 'application/json'
  },
  transformResponse: [
    data => {
      try {
        return JSON.parse(data)
      } catch (error) {
        return data
      }
    }
  ]
})

/* Interceptor에서 매 요청마다 최신 토큰을 가져와 지속적으로 갱신 */
authRequest.interceptors.request.use(config => {
  // 로그아웃 API는 토큰 미사용 (참고 코드 기준)
  if (!config.url.includes('logout')) {
    // 그 외 API는 token 사용
    const token = secureLocalStorage.getItem('token')
    if (token) {
      config.headers.token = token
    } else {
      delete config.headers.token
    }
  }
  // 로그아웃 API는 기본 헤더 유지 (토큰 추가/제거 안 함)

  return config
})

//* 3. 인증이 필요한 멀티파트 요청
/*
- 용도: 파일 업로드
- Content-Type가 multipart/form-data
*/
let authMultiPartRequest = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    ...(token && { token }),
    'x-requested-with': 'XMLHttpRequest',
    'Content-Type': 'multipart/form-data'
  },
  transformResponse: [
    data => {
      try {
        return JSON.parse(data)
      } catch (error) {
        return data
      }
    }
  ]
})

/* 마찬가지로 Interceptor에서 매 요청마다 최신 토큰을 가져와 지속적으로 갱신 */
authMultiPartRequest.interceptors.request.use(config => {
  // 멀티파트 요청은 일반적으로 로그아웃을 제외한 모든 API에서 token 사용
  const token = secureLocalStorage.getItem('token')
  if (token) {
    config.headers.token = token
  } else {
    delete config.headers.token
  }

  return config
})

// ============================================
// 유틸리티 함수
// ============================================

/**
 * 로그인 API URL 확인
 */
const getLoginApiUrl = () => '/auth/login'

/**
 * 네트워크 에러 메시지
 */
const networkErrorMessage = '네트워크가 원활하지 않아 사용자 요청을 완료하지 못했습니다. 잠시 후 다시 시도해주세요.'

/**
 * 로그인 페이지로 이동
 */
const goToLogin = () => {
  if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
    window.location.href = '/login'
  }
}

/**
 * 에러 코드 추출 (구형/신규 구조 모두 지원)
 */
const extractErrorCode = data => {
  // 신규 구조: { error: { code, message } }
  if (data?.error) {
    return {
      code: data.error.code,
      message: data.error.message,
      data: data.error.data || data.data
    }
  }
  // 구형 구조: { code, message }
  if (data?.code !== undefined) {
    return {
      code: data.code,
      message: data.message,
      data: data.data
    }
  }
  return { code: null, message: null, data: null }
}

// ============================================
// 로그인 관련 에러 코드 (early return용 - 컴포넌트에서 처리)
// ============================================
const LOGIN_ERROR_CODES = [
  'LOGIN_ID_NOT_FOUND',
  'FAIL_TO_LOGIN',
  'LOCKED_ACCOUNT',
  'IS_NOT_LOGIN_PAGE',
  'UNAUTHORIZED_ACCESS_IP',
  'INVALID_OTP_REQUEST',
  'NEED_OTP_AUTHENTICATION',
  'NEED_OTP_EMAIL_CONFIRM',
  'NEED_OTP_AUTHY_RESISTER',
  'DUPLICATION_ACCESS_EXCEPTION', // 중복 로그인도 컴포넌트에서 처리
  'ACCOUNTS_PASSWORD_EXPIRED'
]

// 숫자 코드 매핑
const LOGIN_ERROR_CODE_NUMBERS = [6006] // DUPLICATION_ACCESS_EXCEPTION

// ============================================
// 인터셉터 - 성공 응답 처리
// ============================================
const interceptorActions = response => {
  if (response.data && response.data.code && response.data.code !== 2000) {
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

// ============================================
// 인터셉터 - 에러 응답 처리
// ============================================
const interceptorErrorActions = error => {
  try {
    // A. 로그인 API 특수 처리 (early return)
    if (error.response?.config?.url && error.response.config.url.includes(getLoginApiUrl())) {
      return Promise.reject(error.response.data || error)
    }

    // B. 네트워크 에러 처리
    if (!error.response) {
      if (error.toString().indexOf('Network Error') > -1 || error.message?.includes('Network')) {
        console.error('Network error:', networkErrorMessage)
        if (typeof window !== 'undefined') {
          alert(networkErrorMessage)
        }
      }
      return Promise.reject(error)
    }

    const data = error.response.data || {}
    const statusCode = error.response.status
    const token = secureLocalStorage.getItem('token')
    const isAuthorized = secureLocalStorage.getItem('isAuthorized') === 'true'

    // C. 구형 에러 응답 구조 처리
    if (!data.error && data.code !== undefined) {
      const code = data.code
      const message = data.message

      // 구형 로그인 예외 코드 처리 (모달 표시)
      const loginExceptionCodeList = [-2021, -4, -8, -9, -10, -11]
      if (loginExceptionCodeList.includes(code) && message) {
        console.error('Login exception:', message)
        // 필요시 alert 표시 (간단한 처리)
        if (typeof window !== 'undefined') {
          alert(message)
        }
      }

      // 네트워크 에러 코드
      if (code === -502) {
        console.error('Network error:', networkErrorMessage)
        if (typeof window !== 'undefined') {
          alert(networkErrorMessage)
        }
      }

      return Promise.reject(error)
    }

    // D. 신규 에러 응답 구조 처리
    if (data.error) {
      const { code: codeOfError, message: messageOfError, data: errorData } = extractErrorCode(data)

      // 로그인 관련 early return (컴포넌트에서 처리)
      if (LOGIN_ERROR_CODES.includes(codeOfError) || LOGIN_ERROR_CODE_NUMBERS.includes(codeOfError)) {
        return Promise.reject(data.error || { code: codeOfError, message: messageOfError, data: errorData })
      }

      // E. 401 인증 에러 처리
      if (statusCode === 401 && token) {
        // DUPLICATION_LOGIN_EXCEPTION 또는 TOKEN_EXPIRED: 강제 로그아웃
        if (codeOfError === 'DUPLICATION_LOGIN_EXCEPTION' || codeOfError === 'TOKEN_EXPIRED' || codeOfError === 4001) {
          // 강제 로그아웃 (서버 요청 없이)
          secureLocalStorage.removeItem('token')
          secureLocalStorage.removeItem('refreshToken')
          secureLocalStorage.setItem('isAuthorized', 'false')
          goToLogin()
        } else {
          // 일반 로그아웃
          import('./api').then(apiModule => {
            apiModule.default
              .auth()
              .logout({})
              .then(() => {
                secureLocalStorage.removeItem('token')
                secureLocalStorage.removeItem('refreshToken')
                secureLocalStorage.setItem('isAuthorized', 'false')
                goToLogin()
              })
              .catch(() => {
                secureLocalStorage.removeItem('token')
                secureLocalStorage.removeItem('refreshToken')
                goToLogin()
              })
          })
        }
        return Promise.reject(error)
      }

      // F. 403 에러 처리
      if (statusCode === 403 && token) {
        secureLocalStorage.removeItem('token')
        secureLocalStorage.removeItem('refreshToken')
        goToLogin()
        return Promise.reject(error)
      }

      // 그 외 에러는 그대로 reject
      return Promise.reject(data.error || error)
    }

    // 알 수 없는 에러 구조
    return Promise.reject(error)
  } catch (e) {
    console.error('Interceptor error:', e)
    return Promise.reject(error)
  }
}

authRequest.interceptors.response.use(interceptorActions, interceptorErrorActions)
noAuthRequest.interceptors.response.use(interceptorActions, interceptorErrorActions)
authMultiPartRequest.interceptors.response.use(interceptorActions, interceptorErrorActions)

export { authRequest, noAuthRequest, authMultiPartRequest }

// 토큰 갱신
export default {
  recreateRequest: nextToken => {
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
