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
  },

  // AI 상담요약
  AIInference() {
    return {
      getInferenceSummary: data =>
        authRequest.get(`/api/v4/chat-rooms/${data.chatRoomId}/inference-summary`, { params: data }),
      postInference: data => authRequest.post(`/api/v4/chat-rooms/${data.chatRoomId}/inference`, data),
      cancelInference: data => authRequest.patch(`/api/v4/chat-rooms/${data.chatRoomId}/inference-cancel`, data),
      postRetryInference: data => authRequest.post(`/api/v4/chat-rooms/${data.chatRoomId}/inference-retry`, data),
      getInferenceCompleteList: data => authRequest.get(`/api/v4/chat-rooms/inference-complete`, { params: data })
    }
  },

  // 왼쪽 상태별로 상담방 리스트
  chatRoomListTab() {
    return {
      getChatRoomListByStatus: data => authRequest.get(`/api/v2/chat-rooms/for-operation`, { params: data }),
      getSummaryChatRoomListByStatus: data =>
        authRequest.get(`/api/v2/chat-rooms/for-operation/summary`, { params: data })
    }
  }
}

export default api
