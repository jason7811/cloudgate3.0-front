/**
 * 하이마트 오프라인API
 *
 * - tess.himart.co.kr/aichatapi (고객/상품/상담 등 오프라인 연동)
 * - localhost (pnpm run dev) → 프록시 사용 (Next.js rewrites), 그 외 → 직접 호출 (CORS 필요)
 */

import axios from 'axios'

const basePath =
  typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_BASEPATH ? process.env.NEXT_PUBLIC_BASEPATH : ''

function getBaseURL() {
  if (typeof window === 'undefined') return `${basePath}/aichatapi`
  return window.location.hostname === 'localhost' ? `${basePath}/aichatapi` : 'https://tess.himart.co.kr/aichatapi'
}

const BASE_URL = getBaseURL()
const AUTH_TOKEN = 'a0b1c0d5e3f9g5h7i6j7k8l'

const offlineApiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Authorization: AUTH_TOKEN
  },
  timeout: 30000
})

offlineApiClient.interceptors.request.use(
  config => {
    console.log(`[Himart 오프라인 API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`)
    return config
  },
  error => Promise.reject(error)
)

offlineApiClient.interceptors.response.use(
  response => {
    console.log(`[Himart 오프라인 API] Response ${response.status} ${response.config.url}`)
    return response
  },
  error => {
    console.error('[Himart 오프라인 API] Error', error)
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

    error.userMessage = '외부 시스템 응답 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
    throw error
  }
)

export const getCustomerInfo = async custId => {
  const response = await offlineApiClient.post('/custinfoselect', {
    CUST_ID: custId
  })
  return response.data
}

export const getProductInfo = async (brchId, prdId) => {
  const response = await offlineApiClient.post('/prdinfoselect', {
    BRCH_ID: brchId,
    PRD_ID: prdId
  })
  return response.data
}

export const getConsultHistory = async custId => {
  const response = await offlineApiClient.post('/coninfoselect', {
    CUST_ID: custId
  })
  return response.data
}

export const getSalesProductInfo = async prdId => {
  const response = await offlineApiClient.post('/saleprdselect', {
    PRD_ID: prdId
  })
  return response.data
}

export const getSttinfoselect = async callId => {
  const response = await offlineApiClient.post('/sttinfoselect', {
    CALL_ID: callId
  })
  return response.data
}

/**
 * 상품 검색 목록 조회 (srchprdlistselect)
 * @param {string} [prdSrch='1']
 * @param {string} [minAmount='1']
 * @param {string} [maxAmount='1000000000']
 * @param {string} [rePrdName='']
 * @param {string} [cproductyn='']
 * @param {string} [inventoryYn='']
 * @param {string} [dctnDt='']
 * @param {string} [sorting='1']
 * @param {string} [subscrtnYn='']
 * @param {string} [onlineYn='']
 * @param {string} [hiliYn='']
 * @param {string} [BRCH_ID='']
 * @returns {Promise<Object>}
 */
export const getSrchPrdListSelect = async (
  prdSrch = '1',
  minAmount = '1',
  maxAmount = '1000000000',
  rePrdName = '',
  cproductyn = '',
  inventoryYn = '',
  dctnDt = '',
  sorting = '1',
  subscrtnYn = '',
  onlineYn = '',
  hiliYn = '',
  BRCH_ID = ''
) => {
  const response = await offlineApiClient.post('/srchprdlistselect', {
    prdSrch,
    minAmount,
    maxAmount,
    rePrdName,
    cproductyn,
    inventoryYn,
    dctnDt,
    sorting,
    subscrtnYn,
    onlineYn,
    hiliYn,
    BRCH_ID
  })
  return response.data
}

/**
 * 품목대분류조회 (itemlclselect)
 * @returns {Promise<Object>}
 */
export const getItemLclSelect = async () => {
  const response = await offlineApiClient.post('/itemlclselect', {})
  return response.data
}

/**
 * 품목중분류조회 (itemmclselect)
 * @param {string} [lclCd='0001']
 * @returns {Promise<Object>}
 */
export const getItemMclSelect = async (lclCd = '0001') => {
  const response = await offlineApiClient.post('/itemmclselect', { lclCd })
  return response.data
}

/**
 * 품목소분류조회 (itemsclselect)
 * @param {string} [mclCd='0001']
 * @returns {Promise<Object>}
 */
export const getItemSclSelect = async (mclCd = '0001') => {
  const response = await offlineApiClient.post('/itemsclselect', { mclCd })
  return response.data
}

/**
 * 품목검색 (srchitemlistselect)
 * @param {string} [mclCd='0001']
 * @param {string} [sclCd='']
 * @param {string} [minAmount='1']
 * @param {string} [maxAmount='1000000']
 * @param {string} [cproductyn='']
 * @param {string} [inventoryYn='']
 * @param {string} [dctnDt='']
 * @param {string} [sorting='1']
 * @param {string} [subscrtnYn='']
 * @param {string} [onlineYn='']
 * @param {string} [hiliYn='']
 * @param {string} [energyYn='']
 * @param {string} [BRCH_ID='A6123E']
 * @returns {Promise<Object>}
 */
export const getSrchItemListSelect = async (
  mclCd = '0001',
  sclCd = '',
  minAmount = '1',
  maxAmount = '1000000',
  cproductyn = '',
  inventoryYn = '',
  dctnDt = '',
  sorting = '1',
  subscrtnYn = '',
  onlineYn = '',
  hiliYn = '',
  energyYn = '',
  BRCH_ID = 'A6123E'
) => {
  const response = await offlineApiClient.post('/srchitemlistselect', {
    mclCd,
    sclCd,
    minAmount,
    maxAmount,
    cproductyn,
    inventoryYn,
    dctnDt,
    sorting,
    subscrtnYn,
    onlineYn,
    hiliYn,
    energyYn,
    BRCH_ID
  })
  return response.data
}

export const postOfflineApi = async (endpoint, data) => {
  const response = await offlineApiClient.post(endpoint, data)
  return response.data
}

/** @deprecated postOfflineApi 사용 권장 */
export const postExternalApi = postOfflineApi

export default offlineApiClient
