/**
 * 하이마트 온라인API
 *
 * - localhost (pnpm run dev) → 프록시 사용: /onlineapi/* → Next.js rewrites → aigateway-dev.e-himart.co.kr:8000
 * - 그 외 (스테이징/실서비스) → 직접 호출: http://aigateway-dev.e-himart.co.kr:8000 (API 서버 CORS 허용 필요)
 * - 인증: X-Gateway-Auth (Bearer), Authority
 * - 환경 변수: NEXT_PUBLIC_ONLINE_API_BASE_URL(직접호출 시), NEXT_PUBLIC_X_GATEWAY_AUTH, NEXT_PUBLIC_API_GATEWAY_AUTHORITY
 */

import axios from 'axios'

const basePath =
  typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_BASEPATH ? process.env.NEXT_PUBLIC_BASEPATH : ''

const ONLINE_API_DIRECT_URL =
  typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_ONLINE_API_BASE_URL
    ? process.env.NEXT_PUBLIC_ONLINE_API_BASE_URL
    : 'http://aigateway-dev.e-himart.co.kr:8000'

/**
 * 실행 환경에 따른 BASE_URL 결정 (CORS 회피를 위해 localhost도 프록시 사용)
 * - localhost → 상대 경로 /onlineapi (Next.js rewrites 프록시)
 * - 그 외 → 절대 URL (직접 호출). HTTPS 페이지면 API도 HTTPS로 요청 (mixed-content 차단 방지)
 */
function getBaseURL() {
  if (typeof window === 'undefined') return `${basePath}/onlineapi`
  if (window.location.hostname === 'localhost') return `${basePath}/onlineapi`
  let url = ONLINE_API_DIRECT_URL
  if (window.location.protocol === 'https:' && url.startsWith('http:')) {
    url = url.replace(/^http:\/\//i, 'https://')
  }
  return url
}

const BASE_URL = getBaseURL()

const X_GATEWAY_AUTH =
  typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_X_GATEWAY_AUTH
    ? process.env.NEXT_PUBLIC_X_GATEWAY_AUTH
    : ''

const AUTHORITY =
  typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_GATEWAY_AUTHORITY
    ? process.env.NEXT_PUBLIC_API_GATEWAY_AUTHORITY
    : ''

const onlineApiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(X_GATEWAY_AUTH && { 'X-Gateway-Auth': X_GATEWAY_AUTH }),
    ...(AUTHORITY && { Authority: AUTHORITY })
  },
  timeout: 30000
})

onlineApiClient.interceptors.request.use(
  config => {
    console.log(
      `[Himart 온라인 API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`
    )
    return config
  },
  error => Promise.reject(error)
)

onlineApiClient.interceptors.response.use(
  response => {
    console.log(
      `[Himart 온라인 API] Response ${response.status} ${response.config.url}`
    )
    return response
  },
  error => {
    console.error('[Himart 온라인 API] Error', error)
    const cfg = error?.config || {}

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

    const status = error.response.status
    const data = error.response.data
    const detail =
      typeof data === 'object'
        ? data?.message ?? data?.detail ?? data?.error ?? JSON.stringify(data)
        : String(data)
    error.message = `${status} ${detail}`.trim()
    error.userMessage =
      '외부 시스템 응답 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
    throw error
  }
)

/**
 * GET 요청
 */
export const getOnlineApi = async (endpoint, params = {}) => {
  const response = await onlineApiClient.get(endpoint, { params })
  return response.data
}

/**
 * POST 요청
 */
export const postOnlineApi = async (endpoint, data) => {
  const response = await onlineApiClient.post(endpoint, data)
  return response.data
}

/**
 * PUT 요청
 */
export const putOnlineApi = async (endpoint, data) => {
  const response = await onlineApiClient.put(endpoint, data)
  return response.data
}

/**
 * DELETE 요청
 */
export const deleteOnlineApi = async endpoint => {
  const response = await onlineApiClient.delete(endpoint)
  return response.data
}

/**
 * 구매내역조회
 * POST /v1/customers/orders/list
 *
 * @param {string} mbrNo - EC회원번호
 * @param {string} hisisCustId - 하이시스고객ID
 * @param {string} strtDt - 조회시작일자 (YYYYMMDD)
 * @param {string} endDt - 조회종료일자 (YYYYMMDD)
 * @param {string} cnclPsbOrd - 주문취소가능주문 (Y/N)
 * @param {string} rtnExchPsbOrd - 교환/환불가능주문 (Y/N)
 * @param {string} dlvInfoChgPsbOrd - 배송정보변경가능주문 (Y/N)
 * @param {string} cnclReqOrd - 취소요청주문 (Y/N)
 * @param {string} ordClmNo - 온라인주문번호
 * @param {string|number} ordClmDtlSn - 온라인주문순번 (전송 시 number로 변환)
 * @param {string} [reqOrdListJson] - reqOrdList JSON 문자열 (배열: [{ ordClmNo, ordClmDtlSn(number), brchId, srDt, srNo, srBkdnSeq }], REQ)
 * @returns {Promise<{ status: string, message: string, code: string, timestamp: number, data: { ordList: Array<object> } }>}
 *   - data.ordList: 주문 목록(배열). API가 단일 객체로 내려오면 배열로 정규화함.
 */
export const getOrderList = async (
  mbrNo,
  hisisCustId,
  strtDt,
  endDt,
  cnclPsbOrd,
  rtnExchPsbOrd,
  dlvInfoChgPsbOrd,
  cnclReqOrd,
  ordClmNo,
  ordClmDtlSn,
  reqOrdListJson = '[]'
) => {
  let reqOrdList = []
  try {
    reqOrdList =
      typeof reqOrdListJson === 'string'
        ? JSON.parse(reqOrdListJson || '[]')
        : Array.isArray(reqOrdListJson)
          ? reqOrdListJson
          : []
  } catch {
    reqOrdList = []
  }
  // ordClmDtlSn 타입은 number
  const ordClmDtlSnNum = Number(ordClmDtlSn)
  const reqOrdListNormalized = reqOrdList.map(item => ({
    ...item,
    ordClmDtlSn: Number(item.ordClmDtlSn)
  }))
  const body = {
    mbrNo,
    hisisCustId,
    strtDt,
    endDt,
    cnclPsbOrd,
    rtnExchPsbOrd,
    dlvInfoChgPsbOrd,
    cnclReqOrd,
    ordClmNo,
    ordClmDtlSn: ordClmDtlSnNum,
    reqOrdList: reqOrdListNormalized
  }
  const response = await onlineApiClient.post('/v1/customers/orders/list', body)
  const data = response.data
  // API가 data.ordList를 단일 객체로 내려주는 경우 배열로 통일
  if (data?.data?.ordList != null && !Array.isArray(data.data.ordList)) {
    data.data.ordList = [data.data.ordList]
  }
  return data
}

/**
 * 상품 상세 조회
 * GET /v1/product/detail
 *
 * @param {string} goodsNo - 상품번호
 * @returns {Promise<object>}
 */
export const getProductDetail = async (goodsNo) => {
  const response = await onlineApiClient.get('/v1/product/detail', {
    params: { goodsNo }
  })
  return response.data
}

/**
 * AI 챗봇 지난 대화 요약
 * GET /ai/abstraction/v1/chat/summary
 *
 * @param {string} custId - 고객 ID (cust_id)
 * @param {string} threadId - 스레드 ID (thread_id)
 */
export const getChatSummary = async (custId, threadId) => {
  const cust_id = custId != null ? String(custId) : ''
  const thread_id = threadId != null ? String(threadId) : ''
  const response = await onlineApiClient.get('/ai/abstraction/v1/chat/summary', {
    params: { cust_id, thread_id }
  })
  return response.data
}

export default onlineApiClient
