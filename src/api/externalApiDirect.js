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
    if (error.code === 'ECONNABORTED') throw new Error('요청 시간이 초과되었습니다.')
    if (!error.response) throw new Error('네트워크 연결을 확인해주세요. (CORS 가능성)')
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
