import { authRequest } from './baseApi'

/**
 * 티켓 메뉴 전용 API 클라이언트
 * - 상담데스크 티켓 등 티켓 관련 API만 모음
 */
const api = {
  getTickets(data) {
    const params = { ...(data?.sendData ?? data) }
    if (params.brandIds === 'all') {
      params.brandIds = ''
    }
    return authRequest.get('/api/apps/v2/tickets', { params })
  },
  /**
   * 티켓 등록 (POST)
   * @param {object} data - 요청 바디
   */
  registerTickets(data) {
    return authRequest.post('/api/apps/v2/tickets', data ?? {})
  },
  /**
   * 고객정보 등록 (POST)
   * @param {object} data - 요청 바디
   */
  registerCustomer(data) {
    return authRequest.post('/api/apps/v2/tickets/customer', data ?? {})
  },
  /**
   * 브랜드별 고객 목록 조회 (대량 조회 시 응답 지연 가능하여 timeout 30초 적용)
   * @param {{ brandId: string|number }} data - brandId 경로 파라미터
   * @param {{ size?: number }} [params] - size 쿼리 (기본 9999999)
   */
  getCustomersByBrand(data, params = {}) {
    const brandId = data?.brandId ?? data
    const query = { size: params.size ?? 9999999 }
    return authRequest.get(`/gateway/ticket/brand/${brandId}/customers`, { params: query, timeout: 30000 })
  },
  /**
   * 티켓 이벤트 목록 조회 (page, size 고정)
   * @param {{ channelName?: string }} [data] - channelName (기본 'TALK')
   */
  getTicketEvents(data = {}) {
    const channelName = data?.channelName
    return authRequest.get('/gateway/ticket/event', { params: { channelName, page: 1, size: 100 } })
  },
  /**
   * 티켓 enum 목록 조회 (data: ticketPriority, ticketStatus, ticketIncomingChannel)
   * @returns {Promise<{ data: { ticketPriority, ticketStatus, ticketIncomingChannel } }>}
   */
  getTicketEnums() {
    return authRequest.get('/gateway/ticket/enums')
  }
}

export default api
