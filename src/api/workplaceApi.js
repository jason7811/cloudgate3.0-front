import { authRequest, noAuthRequest, authMultiPartRequest } from './baseApi'

/**
 * API 클라이언트
 *  */
const api = {
  // 상담 분석 - 티켓 분석 - 티켓 대시보드
  ticketDashboard() {
    return {
      getEnums: data => authRequest.get('/gateway/ticket/enums', { params: data }),
      getList: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/task-type-tags`, { params: data }),
      getListExcel: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/task-type-tags/excel`, { params: data }),
      getTaskType: () => authRequest.get(`/gateway/v3/tickets/brands/${data.brandId}/task-types`),
      getTags: data => authRequest.get(`/gateway/v3/tickets/brands/${data.brandId}/tags`, { params: data })
    }
  },
  // 상담 분석 - 티켓 분석 - 티켓 통계
  ticketStats() {
    return {
      getList: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/incoming`, { params: data }),
      getListExcel: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/incoming/excel`, { params: data })
    }
  },
  // 상담 분석 - 상담 분석 - 상담 현황
  consultationStatus() {
    return {
      getMailsByBrand: data => authRequest.get(`/api/v2/module-channels/${data.brandId}/mail`, { params: data }),
      getAgentsByBrand: data => authRequest.get(`/api/v3/brands/${data.brandId}/agents`, { params: data })
    }
  },
  // 상담 분석 - 상담 분석 - 상담 통계
  consultationAnalysis() {
    return {
      getIsUsingModuleChannel: data => authRequest.get(`/api/brand/isUsableModuleChannel`, { params: data }),
      getForm: data => authRequest.get(`/api/v1/form/statistics/on-premise/codes`, { params: data }),
      getAgentsByBrand: data => authRequest.get(`/api/v3/brands/${data.brandId}/agents`, { params: data }),
      getCategoriesByBrand: data => authRequest.get(`/api/v3/brands/${data.brandId}/categories`, { params: data }),
      getScenariosByBrand: data => authRequest.get(`/api/v3/brands/${data.brandId}/scenarios`, { params: data }),
      getListFromCategoryIncoming: data =>
        authRequest.get(`/api/statistics/categoryIncomingStatistics`, { params: data }),
      getListFromScenarioIncoming: data => authRequest.get(`/api/statistics/scenarioIncoming`, { params: data }),
      getListFromCallIncoming: data => authRequest.get(`/api/v2/statistics/call-incoming`, { params: data })
    }
  }
}

export default api
