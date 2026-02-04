/**
 * 외부 API 호출 함수
 *
 * - 개발: /aichatapi/* -> Next.js rewrites로 tess.himart.co.kr 프록시
 * - 프로덕션: 상대 경로 /aichatapi 사용 → 실제 서버(Nginx 등)에서 tess.himart.co.kr로 프록시 필요.
 *   (직접 cross-origin 호출 시 CORS·Mixed Content로 브라우저가 차단함)
 */

import axios from 'axios'

// next.config basePath와 맞추려면 빌드 시 NEXT_PUBLIC_BASEPATH 설정 (없으면 '')
const basePath =
  typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_BASEPATH ? process.env.NEXT_PUBLIC_BASEPATH : ''

// 상대 경로로 호출 → 개발 시 Next rewrites, 프로덕션 시 실제 서버 프록시가 tess.himart.co.kr로 전달
const BASE_URL = `${basePath}/aichatapi`

const AUTH_TOKEN = 'a0b1c0d5e3f9g5h7i6j7k8l'

/**
 * axios 인스턴스 생성
 */
const externalApiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Authorization: AUTH_TOKEN
  },
  timeout: 30000
})

/**
 * 요청 인터셉터 - 로깅
 */
externalApiClient.interceptors.request.use(
  config => {
    console.log(`[External API Request] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`)
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

/**
 * 응답 인터셉터
 */
externalApiClient.interceptors.response.use(
  response => {
    console.log(`[External API Response] ${response.status} ${response.config.url}`)
    return response
  },
  error => {
    console.error('[External API Error]', error)

    if (error.code === 'ECONNABORTED') {
      throw new Error('요청 시간이 초과되었습니다.')
    }

    if (!error.response) {
      throw new Error('네트워크 연결을 확인해주세요.')
    }

    throw error
  }
)

/**
 * 고객 조회
 * @param {string} custId - 고객 ID
 * @returns {Promise} 고객 정보
 */
export const getCustomerInfo = async custId => {
  const response = await externalApiClient.post('/custinfoselect', {
    CUST_ID: custId
  })
  return response.data
}

/**
 * 오프라인 상품 혜택 정보 조회
 * @param {string} brchId - 지점 ID
 * @param {string} prdId - 상품 ID
 * @returns {Promise} 상품 정보
 */
export const getProductInfo = async (brchId, prdId) => {
  const response = await externalApiClient.post('/prdinfoselect', {
    BRCH_ID: brchId,
    PRD_ID: prdId
  })
  return response.data
}

/**
 * 상담 이력 조회
 * @param {string} custId - 고객 ID
 * @returns {Promise} 상담 이력
 */
export const getConsultHistory = async custId => {
  const response = await externalApiClient.post('/coninfoselect', {
    CUST_ID: custId
  })
  return response.data
}

/**
 * 세일즈툴 상품 정보 조회
 * @param {string} prdId - 상품 ID
 * @returns {Promise} 세일즈 상품 정보
 */
export const getSalesProductInfo = async prdId => {
  const response = await externalApiClient.post('/saleprdselect', {
    PRD_ID: prdId
  })
  return response.data
}

/**
 * STT 상담 상세 조회
 * @param {string} callId - STT 상담 ID
 * @returns {Promise} STT 상담 상세 정보
 */
export const getSttinfoselect = async callId => {
  const response = await externalApiClient.post('/sttinfoselect', {
    CALL_ID: callId
  })
  return response.data
}

/**
 * 일반적인 POST 요청 (향후 추가될 API용)
 * @param {string} endpoint - API 엔드포인트 (예: '/newendpoint')
 * @param {Object} data - 요청 데이터
 * @returns {Promise} 응답 데이터
 *
 * @example
 * // 새로운 API 추가 시 사용
 * const result = await postExternalApi('/newendpoint', { PARAM1: 'value1' });
 */
export const postExternalApi = async (endpoint, data) => {
  const response = await externalApiClient.post(endpoint, data)
  return response.data
}

// axios 인스턴스도 export (직접 사용이 필요한 경우)
export default externalApiClient
