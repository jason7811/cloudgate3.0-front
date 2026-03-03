/**
 * himart 관련 외부 API 모듈
 *
 * - offlineApi: 오프라인API (tess.himart.co.kr/aichatapi)
 * - onlineApi: 온라인API (추가 예정)
 */

// 오프라인API
export {
  getCustomerInfo,
  getProductInfo,
  getConsultHistory,
  getSalesProductInfo,
  getSttinfoselect,
  getItemLclSelect,
  getItemMclSelect,
  getItemSclSelect,
  getSrchItemListSelect,
  getSrchPrdListSelect,
  postOfflineApi,
  postExternalApi,
  default as offlineApiClient
} from './offlineApi'

/** @deprecated offlineApiClient 사용 권장 */
export { default as externalApiClient } from './offlineApi'

// 온라인API
export {
  getOnlineApi,
  postOnlineApi,
  putOnlineApi,
  deleteOnlineApi,
  getOrderList,
  getProductDetail,
  getChatSummary,
  default as onlineApiClient
} from './onlineApi'
