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
  }
}

export default api
