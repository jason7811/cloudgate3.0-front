// ** Axios
import axios from 'axios'
import { jwtDecode } from 'jwt-decode'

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
- 특징: 토큰 없이 호출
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
  const token = secureLocalStorage.getItem('token')

  if (token) {
    config.headers.token = token
  } else {
    delete config.headers.token
  }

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
  const token = secureLocalStorage.getItem('token')

  if (token) {
    config.headers.token = token
  } else {
    delete config.headers.token
  }

  return config
})

// 인터셉터 - 응답 처리
const interceptorActions = response => {
  if (response.data && response.data.code && response.data.code !== 2000) {
    const error = new Error(response.data.msg)

    error.response = {
      // axios 기본 에러 객체의 형식을 유지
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

//* 인터셉터 - 오류 예외처리
const interceptorErrorActions = error => {
  try {
    const status = error.response?.status
    const token = secureLocalStorage.getItem('token')

    // 세션 만료 시 자동 로그아웃
    if (status === 401 && token) {
      try {
        const decoded = jwtDecode(token)
        const email = JSON.parse(decoded.details)?.email

        // API 호출을 위해 api 인스턴스 가져오기
        import('./api').then(apiModule => {
          apiModule.default
            .auth()
            .logout({ email })
            .then(() => {
              secureLocalStorage.clear()
              window.location.href = '/login'
            })
        })
      } catch (decodeError) {
        console.error('JWT decode error:', decodeError)
      }
    }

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
