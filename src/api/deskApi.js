import { authRequest, noAuthRequest, authMultiPartRequest } from './baseApi'

/**
 * API 클라이언트
 *  */
const api = {
  // 대기큐 영역
  waitingQue() {
    return {
      getCategories: data => authRequest.get(`/api/v2/agents/${data.agentId}/categories`, { params: data }),
      getWaitingStatus: data => authRequest.get(`/api/v2/chat-rooms/waiting-status`, { params: data }),
      getSubscribeURL: data => authRequest.get(`/api/brand/subscribeUrls`, { params: data })
    }
  },
  // 상담데스크 보드 (전체, 루트 페이지)
  board() {
    return {
      getBanWords: data => authRequest.get(`/api/brand/banWord/searchWords`, { params: data }),
      pickChatRoom: data => authRequest.post(`/api/chat/pickChatRoom`, data),
      patchWorkingStatus: data => authRequest.patch(`/api/v2/agents`, data)
    }
  }
}

export default api
