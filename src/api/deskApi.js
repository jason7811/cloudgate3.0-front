import { authRequest, noAuthRequest, authMultiPartRequest } from './baseApi'

/**
 * API 클라이언트
 *  */
const api = {
  // 대기큐 영역
  waitingQue() {
    return {
      getCategories: data => authRequest.get(`/api/v2/agents/${data.agentId}/categories`, { params: data.sendData }),
      getWaitingStatus: data => authRequest.get(`/api/v2/chat-rooms/waiting-status`, { params: data.sendData }),
      getSubscribeURL: data => authRequest.get(`/api/brand/subscribeUrls`, { params: data.sendData })
    }
  },

  // 상담데스크 보드 (전체, 루트 페이지)
  board() {
    return {
      getBanWords: data => authRequest.get(`/api/brand/banWord/searchWords`, { params: data.sendData }),
      pickChatRoom: data => authRequest.post(`/api/chat/pickChatRoom`, data.sendData),
      patchWorkingStatus: data => authRequest.patch(`/api/v2/agents`, data.sendData)
    }
  },

  // AI 상담요약
  AIInference() {
    return {
      getInferenceSummary: data =>
        authRequest.get(`/api/v4/chat-rooms/${data.chatRoomId}/inference-summary`, { params: data.sendData }),
      postInference: data => authRequest.post(`/api/v4/chat-rooms/${data.chatRoomId}/inference`, data.sendData),
      cancelInference: data =>
        authRequest.patch(`/api/v4/chat-rooms/${data.chatRoomId}/inference-cancel`, data.sendData),
      postRetryInference: data =>
        authRequest.post(`/api/v4/chat-rooms/${data.chatRoomId}/inference-retry`, data.sendData),
      getInferenceCompleteList: data =>
        authRequest.get(`/api/v4/chat-rooms/inference-complete`, { params: data.sendData })
    }
  },

  // 왼쪽 상태별로 상담방 리스트
  chatRoomList() {
    return {
      getChatRoomListByStatus: data => authRequest.get(`/api/v2/chat-rooms/for-operation`, { params: data.sendData }),
      getSummaryChatRoomListByStatus: data =>
        authRequest.get(`/api/v2/chat-rooms/for-operation/summary`, { params: data.sendData })
    }
  },

  // 가운데 영역
  chatRoomTab() {
    return {
      getChatRoomDetail: data => authRequest.get(`/api/v2/chat-rooms/${data.chatRoomId}`, { params: data.sendData }),
      getMessageList: data => authRequest.get(`/api/chat/${data.chatRoomId}/messages`, { params: data.sendData }),
      getShowChatRoomInput: data => authRequest.get(`/api/chat/availableMapping`, { params: data.sendData }),
      getCanPickChatRoom: data =>
        authRequest.get(`/api/v1/service/chat-rooms/${data.chatRoomId}/pick-availability`, { params: data.sendData }),
      getBanWords: data => authRequest.get(`/api/chat/${data.chatRoomId}/banWords`, { params: data.sendData }),
      postSendMultiFile: data =>
        authMultiPartRequest.post(`/api/v2/chat-rooms/send-multifile`, data.sendData, {
          timeout: 50000
        }),
      getSurveyOptionByBrand: data =>
        authRequest.get(`/api/external/survey/fetchBrandSurveyOption`, { params: data.sendData }),
      getSurveyList: data => authRequest.get(`/api/external/survey/fetchSurveyList`, { params: data.sendData }),
      postSendTextChatMessage: data => authRequest.post(`/api/chat/sendTextChatMessage`, data.sendData),
      postSendImageChatMessage: data => authRequest.post(`/api/chat/sendImageChatMessage`, data.sendData),
      getImageTemplates: data => authRequest.get(`/api/brand/fetch/templatesPage`, { params: data.sendData }),
      toggleChatRoomHold: data =>
        authRequest.patch(`/api/v2/chat-rooms/${data.chatRoomId}/status-hold-toggle`, data.sendData),
      getCounselBrandList: data => authRequest.get(`/api/v3/brands/neopharm-counsel-brands`, { params: data.sendData }),
      getCounselCategoryList: data =>
        authRequest.get(`/api/v1/brand/${data.brandId}/brand-counsel-type-leaf`, { params: data.sendData }),
      postCreateCafe24Memo: data => authRequest.post(`/api/brand/cafe24/orderMemo/create`, data.sendData),
      getSummaryOptionByChatRoom: data =>
        authRequest.get(`/api/chat/${data.chatRoomId}/summary-options`, { params: data.sendData }),
      postSummary: data => authRequest.post(`/api/chat/summary`, data.sendData),
      getAgentsByBrand: data => authRequest.get(`/api/v3/brands/${data.brandId}/agents`, { params: data.sendData }),
      postTakeOverRoom: data => authRequest.post(`/api/chat/takeOverChatRoom`, data.sendData),
      postCloseChatRoom: data => authRequest.post(`/api/chat/sendChatRoomClose`, data.sendData),
      postSendMailMessage: data => authRequest.post(`/api/chat/sendMailMessage`, data.sendData),
      postFileUpload: data => authRequest.post(`/api/external/mail/fileUpload`, data.sendData),
      getCanAssignAgentList: data =>
        authRequest.get(`/api/v1/service/brands/${data.brandId}/consult-available-agents`, { params: data.sendData }),
      postAssignAgent: data => authRequest.post(`/api/chat/assignByManager`, data.sendData),
      getSmartStoreOption: data =>
        authRequest.get(`/api/brand/${data.brandId}/custom-options/smart-store`, { params: data.sendData }),
      getMakeShopOption: data =>
        authRequest.get(`/api/brand/${data.brandId}/customOptions/makeshop`, { params: data.sendData }),
      getCafe24MallOption: data =>
        authRequest.get(`/api/brand/${data.brandId}/cafe24/mallInfo`, { params: data.sendData }),
      getCommerceOption: data => authRequest.get(`/api/brand/customOption/commerce/use`, { params: data.sendData }),
      getModuleChannelStatus: data => authRequest.get(`/api/brand/moduleChannelsStatus`, { params: data.sendData }),
      getCustomerInfo: data => authRequest.get(`/api/customer`, { params: data.sendData }),
      getQnaOption: data => authRequest.get(`/api/brand/${data.brandId}/qna-options`, { params: data.sendData }),
      getMailTemplateList: data => authRequest.get(`/api/v2/templates`, { params: data.sendData }),
      getCustomTemplateList: data => authRequest.get(`/api/agent/fetchCustomTemplates`, { params: data.sendData }),
      postSaveCustomTemplate: data => authRequest.post(`/api/agent/saveCustomTemplate`, data.sendData),
      postDeleteCustomTemplate: data =>
        authRequest.post(`/api/agent/deleteCustomTemplate`, null, {
          params: { customTemplateId: data.customTemplateId }
        }),
      getMessageHistories: data => authRequest.get(`/api/customer/messages`, { params: data.sendData }),

      putEditCustomerInfo: data =>
        authRequest.put(`/api/customer/v2/editCustomerInfo`, data.sendData, { params: data.params }),
      getTicketListByCustomer: data => authRequest.get(`/gateway/ticket/customerByTickets`, { params: data.sendData }),
      getCafe24OrderListByCellPhone: data =>
        authRequest.get(`/api/brand/cafe24/orderInfo/cellPhone`, { params: data.sendData }),
      getCafe24OrderListByMemberId: data =>
        authRequest.get(`/api/brand/cafe24/orderInfo/memberId`, { params: data.sendData }),
      getCafe24OrderListByOrderId: data =>
        authRequest.get(`/api/brand/cafe24/orderInfo/orderId`, { params: data.sendData }),
      getCafe24OrderDetailByCellPhone: data =>
        authRequest.get(`/api/brand/cafe24/orderInfo/detail/cellPhone`, { params: data.sendData }),
      getCafe24OrderDetailByMemberId: data =>
        authRequest.get(`/api/brand/cafe24/orderInfo/detail/memberId`, { params: data.sendData }),
      getCafe24OrderDetailByOrderId: data =>
        authRequest.get(`/api/brand/cafe24/orderInfo/detail/orderId`, { params: data.sendData }),
      getCommerceUserInfoByCellPhone: data =>
        authRequest.get(`/api/external/commerce/userInfo/cellphone`, { params: data.sendData }),
      getCommerceOrderInfoByCellPhone: data =>
        authRequest.get(`/api/external/commerce/orderInfo/cellphone`, { params: data.sendData }),
      getCommerceOrderInfoByMemberId: data =>
        authRequest.get(`/api/external/commerce/orderInfo/memberId`, { params: data.sendData }),
      getNaverCommerceOrderDetailByOrderId: data =>
        authRequest.get(`/api/v1/naver-commerce/orders/${data.orderId}`, { params: data.sendData }),
      getNaverCommerceOrderList: data => authRequest.get(`/api/v1/naver-commerce/orders`, { params: data.sendData }),
      getMakeShopOrderInfoByOrderNum: data => authRequest.get(`/api/makeshop/orderInfo`, { params: data.sendData }),
      getMakeShopOrderList: data => authRequest.get(`/api/makeshop/order`, { params: data.sendData }),
      getMakeShopVersionCheck: data => authRequest.get(`/api/makeshop/order/version-check`, { params: data.sendData }),
      getCustomerInfoFromExternalByPhoneNumberAndUserKey: data =>
        authRequest.get(`/api/v2/brands/${data.brandId}/customer-external-api-info`, { params: data.sendData }),
      getBrandInfoFromExternalByPhoneNumberAndUserKey: data =>
        authRequest.get(`/api/v2/brands/${data.brandId}/brand-external-api`, { params: data.sendData }),
      getFaqCategories: data =>
        authRequest.get(`/api/v3/brands/${data.brandId}/faq-categories`, { params: data.sendData }),
      getFaqCategoriesLeaf: data =>
        authRequest.get(`/api/v3/brands/${data.brandId}/faq-categories-leaf`, { params: data.sendData }),
      getAIAssistanceList: data => authRequest.post(`/api/v1/ai/assistance-faqs`, data.sendData, { timeout: 60000 }),
      getOrderTicketChatRoomList: data =>
        authRequest.get(`/api/apps/v1/service/tickets/orders/for-operation`, {
          params: data.sendData
        }),
      patchOrderTicketMapping: data =>
        authRequest.patch(`/api/apps/v1/tickets/orders/${data.ticketId}/mapping-ticket`, data.sendData)
    }
  }
}

export default api
