/**
 * 외부 API 호출 (환경에 따라 자동 전환)
 *
 * - localhost (pnpm run dev) → 프록시 사용: /aichatapi/* → Next.js rewrites → tess.himart.co.kr (CORS 없음)
 * - 그 외 (스테이징/실서비스) → 직접 호출: https://tess.himart.co.kr/aichatapi (API 서버 CORS 허용 필요)
 */

import axios from 'axios'

const basePath =
  typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_BASEPATH ? process.env.NEXT_PUBLIC_BASEPATH : ''

/**
 * 실행 환경에 따른 BASE_URL 결정 (런타임 hostname 기준)
 * - localhost → 상대 경로 (Next.js rewrites 프록시)
 * - 그 외 → 절대 URL (직접 호출)
 */
function getBaseURL() {
  if (typeof window === 'undefined') return `${basePath}/aichatapi`
  return window.location.hostname === 'localhost'
    ? `${basePath}/aichatapi`
    : 'https://tess.himart.co.kr/aichatapi'
}

const BASE_URL = getBaseURL()
const AUTH_TOKEN = 'a0b1c0d5e3f9g5h7i6j7k8l'

const externalApiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Authorization: AUTH_TOKEN
  },
  timeout: 30000
})

externalApiClient.interceptors.request.use(
  config => {
    console.log(`[External API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`)
    return config
  },
  error => Promise.reject(error)
)

externalApiClient.interceptors.response.use(
  response => {
    console.log(`[External API] Response ${response.status} ${response.config.url}`)
    return response
  },
  error => {
    console.error('[External API] Error', error)
    const cfg = error?.config || {}

    // UI에서 개발자도구 없이 확인할 수 있도록 디버그 정보 첨부
    error.__debug = {
      time: new Date().toISOString(),
      code: error?.code ?? null,
      message: error?.message ?? null,
      isAxiosError: Boolean(error?.isAxiosError),
      request: {
        method: cfg?.method ?? null,
        baseURL: cfg?.baseURL ?? null,
        url: cfg?.url ?? null,
        timeout: cfg?.timeout ?? null
      },
      response: error?.response
        ? {
            status: error.response.status ?? null,
            statusText: error.response.statusText ?? null,
            headers: error.response.headers ?? null,
            data: error.response.data ?? null
          }
        : null
    }

    if (error?.code === 'ECONNABORTED') {
      error.userMessage = '요청 처리 시간이 초과되었습니다. 잠시 후 다시 시도해주세요.'
      throw error
    }

    if (!error?.response) {
      error.userMessage = '요청을 처리할 수 없습니다. 잠시 후 다시 시도해주세요.'
      throw error
    }

    error.userMessage =
      '외부 시스템 응답 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
    throw error
  }
)

export const getCustomerInfo = async custId => {
  const response = await externalApiClient.post('/custinfoselect', { CUST_ID: custId })
  return response.data
}

export const getProductInfo = async (brchId, prdId) => {
  const response = await externalApiClient.post('/prdinfoselect', {
    BRCH_ID: brchId,
    PRD_ID: prdId
  })
  return response.data
}

export const getConsultHistory = async custId => {
  const response = await externalApiClient.post('/coninfoselect', { CUST_ID: custId })
  return response.data
}

export const getSalesProductInfo = async prdId => {
  const response = await externalApiClient.post('/saleprdselect', { PRD_ID: prdId })
  return response.data
}

export const getSttinfoselect = async callId => {
  const response = await externalApiClient.post('/sttinfoselect', { CALL_ID: callId })
  return response.data
}

export const postExternalApi = async (endpoint, data) => {
  const response = await externalApiClient.post(endpoint, data)
  return response.data
}

export default externalApiClient
