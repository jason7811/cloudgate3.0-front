/**
 * 외부 API 직접 호출 (테스트 전용)
 *
 * - tess.himart.co.kr 로 cross-origin 직접 호출 (프록시/rewrites 미사용)
 * - CORS·실서버 동작 재현 테스트용. 실제 서비스는 externalApi.js(상대 경로 + 프록시) 사용
 */

import axios from 'axios'

const BASE_URL = 'http://tess.himart.co.kr:80/aichatapi'
const AUTH_TOKEN = 'a0b1c0d5e3f9g5h7i6j7k8l'

const externalApiDirectClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Authorization: AUTH_TOKEN
  },
  timeout: 30000
})

externalApiDirectClient.interceptors.request.use(
  config => {
    console.log(`[External API Direct] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`)
    return config
  },
  error => Promise.reject(error)
)

externalApiDirectClient.interceptors.response.use(
  response => {
    console.log(`[External API Direct] Response ${response.status} ${response.config.url}`)
    return response
  },
  error => {
    console.error('[External API Direct] Error', error)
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

    // 브라우저 차단 또는 외부 시스템 무응답 등으로 응답 객체가 없는 경우
    if (!error?.response) {
      error.userMessage = '요청을 처리할 수 없습니다. 잠시 후 다시 시도해주세요.'
      throw error
    }

    // 외부 시스템에서 오류 응답을 내려준 경우
    error.userMessage = '외부 시스템 응답 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
    throw error
  }
)

export const getCustomerInfoDirect = async custId => {
  const response = await externalApiDirectClient.post('/custinfoselect', { CUST_ID: custId })
  return response.data
}

export const getProductInfoDirect = async (brchId, prdId) => {
  const response = await externalApiDirectClient.post('/prdinfoselect', {
    BRCH_ID: brchId,
    PRD_ID: prdId
  })
  return response.data
}

export const getConsultHistoryDirect = async custId => {
  const response = await externalApiDirectClient.post('/coninfoselect', { CUST_ID: custId })
  return response.data
}

export const getSalesProductInfoDirect = async prdId => {
  const response = await externalApiDirectClient.post('/saleprdselect', { PRD_ID: prdId })
  return response.data
}

export const getSttinfoselectDirect = async callId => {
  const response = await externalApiDirectClient.post('/sttinfoselect', { CALL_ID: callId })
  return response.data
}

export const postExternalApiDirect = async (endpoint, data) => {
  const response = await externalApiDirectClient.post(endpoint, data)
  return response.data
}

export default externalApiDirectClient
