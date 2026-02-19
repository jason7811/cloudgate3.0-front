import { authRequest, noAuthRequest, authMultiPartRequest } from './baseApi'

/**
 * API 클라이언트
 *  */
const api = {
  // 검색 공통 (상담사 목록 등)
  search() {
    return {
      getAgents: data =>
        authRequest.get(`/api/v3/brands/${data.brandId}/agents`, { params: data.sendData })
    }
  },

  // 상담 분석 - 티켓 분석 - 티켓 대시보드
  ticketDashboard() {
    return {
      getEnums: data => authRequest.get('/gateway/ticket/enums', { params: data.sendData }),
      getList: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/task-type-tags`, {
          params: data.sendData
        }),
      getListExcel: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/task-type-tags/excel`, {
          params: data.sendData
        }),
      // 캐스케이드: 브랜드 기준 task-type 목록 (params 없으면 최상위, parentTaskTypeId 있으면 하위)
      getTaskTypes: data =>
        authRequest.get(`/gateway/v3/tickets/brands/${data.brandId}/task-types`, {
          ...(data.sendData && { params: data.sendData })
        }),
      // 검색: talkBrandId 등 쿼리로 task-type 검색
      searchTaskTypes: data => authRequest.get('/gateway/v3/tickets/task-types', { params: data.sendData }),
      getTags: data => authRequest.get(`/gateway/v3/tickets/brands/${data.brandId}/tags`, { params: data.sendData })
    }
  },

  // 상담 분석 - 티켓 분석 - 티켓 통계
  ticketStats() {
    return {
      getList: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/incoming`, { params: data.sendData }),
      getListExcel: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/incoming/excel`, { params: data.sendData })
    }
  },

  // 상담 분석 - 상담 분석 - 상담 현황
  consultationStatus() {
    return {
      getMailsByBrand: data =>
        authRequest.get(`/api/v2/module-channels/${data.brandId}/mail`, { params: data.sendData }),
      getAgentsByBrand: data => authRequest.get(`/api/v3/brands/${data.brandId}/agents`, { params: data.sendData })
    }
  },

  // 상담 분석 - 상담 분석 - 상담 통계
  consultationStats() {
    return {
      getIsUsingModuleChannel: data => authRequest.get(`/api/brand/isUsableModuleChannel`, { params: data.sendData }),
      getForm: data => authRequest.get(`/api/v1/form/statistics/on-premise/codes`, { params: data.sendData }),
      getAgentsByBrand: data => authRequest.get(`/api/v3/brands/${data.brandId}/agents`, { params: data.sendData }),
      getCategoriesByBrand: data =>
        authRequest.get(`/api/v3/brands/${data.brandId}/categories`, { params: data.sendData }),
      getScenariosByBrand: data =>
        authRequest.get(`/api/v3/brands/${data.brandId}/scenarios`, { params: data.sendData }),
      getListFromCategoryIncoming: data =>
        authRequest.get(`/api/statistics/categoryIncomingStatistics`, { params: data.sendData }),
      getListFromScenarioIncoming: data =>
        authRequest.get(`/api/statistics/scenarioIncoming`, { params: data.sendData }),
      getListFromCallIncoming: data => authRequest.get(`/api/v2/statistics/call-incoming`, { params: data.sendData })
    }
  },

  // 상담 분석 - 상담 분석 - 메시지 분석
  messageAnalysis() {
    return {
      getList: data => authRequest.get(`/api/v3/brands/${data.brandId}/message-statistics`, { params: data.sendData }),
      getListExcel: data =>
        authRequest.get(`/api/v3/brands/${data.brandId}/message-statistics/excel`, { params: data.sendData }),
      getAgentsByBrand: data => authRequest.get(`/api/v3/brands/${data.brandId}/agents`, { params: data.sendData })
    }
  },

  // 상담 분석 - 상담 분석 - 성과 분석
  performanceAnalysis() {
    return {
      getAgentsByBrand: data => authRequest.get(`/api/v3/brands/${data.brandId}/agents`, { params: data.sendData }),
      getListFromAgent: data => authRequest.get(`/api/indicator/daily/agent`, { params: data.sendData }),
      getListFromChatRoom: data => authRequest.get(`/api/indicator/daily/chatroom`, { params: data.sendData }),
      getList: data => authRequest.get(`/api/indicator/daily/chatroom/leadtime`, { params: data.sendData })
    }
  },

  // 상담 분석 - 설문조사 분석 - 설문조사 통계
  surveyStats() {
    return {
      getDetail: data => authRequest.get(`/api/survey/surveyStatistics`, { params: data.sendData }),
      getDetailExcel: data => authRequest.get(`/api/v2/survey/${data.id}/excel`, { params: data.sendData }),
      getExcelPassword: data =>
        authRequest.get(`/api/v1/work-places/${data.workplaceId}/excel-password`, { params: data.sendData }),
      getList: data => authRequest.get(`/api/survey/statistics/list`, { params: data.sendData })
    }
  },

  // 상담 분석 - 리포트 분석 - 데이터 리포트
  dataReport() {
    return {
      getDetail: data => authRequest.get(`/api/v1/data-reports/brand/${data.id}`, { params: data.sendData })
    }
  },

  // 상담 분석 - 리포트 분석 - 상담 이슈 관리
  consultationIssue() {
    return {
      getAgentsByBrand: data => authRequest.get(`/api/v3/brands/${data.brandId}/agents`, { params: data.sendData }),
      getList: data => authRequest.get(`/api/v1/daily-issues`, { params: data.sendData }),
      getListExcel: data => authRequest.get(`/api/v1/daily-issues/excel`, { params: data.sendData }),
      deleteIssue: data => authRequest.delete(`/api/v1/daily-issues`, data.sendData),
      createIssue: data => authRequest.post(`/api/v1/daily-issues`, data.sendData),
      patchIssue: data => authRequest.patch(`/api/v1/daily-issues/${data.id}`, data.sendData)
    }
  },

  // 회원 관리 - 계정 관리
  accountManagement() {
    return {
      getForm: data => authRequest.get(`/api/v1/form/accounts-filter-info`, { params: data.sendData }),
      getList: data =>
        authRequest.get(`/api/v1/service/work-places/${data.workplaceId}/accounts`, { params: data.sendData }),
      getBrandAndRoles: data =>
        authRequest.get(`/api/v1/service/work-places/${data.workplaceId}/brand-and-roles`, { params: data.sendData }),
      postInvitation: data => authRequest.post(`/api/v1/accounts/invitation`, data.sendData),
      deleteInvitation: data => authRequest.delete(`/api/v1/accounts/${data.id}/invitation`),
      postReInvitation: data => authRequest.post(`/api/v1/accounts/${data.id}/re-invitation`),
      deleteAccount: data =>
        authRequest.delete(`/api/v1/work-places/${data.workplaceId}/accounts`, {
          params: data.sendData
        }),
      patchAccount: data => authRequest.patch(`/api/v1/service/accounts/${data.id}`, data.sendData),
      validEmail: data => authRequest.get(`/api/v1/accounts/email/${data.email}`),
      patchAssignBrands: data =>
        authRequest.patch(`/api/v1/service/work-places/${data.workplaceId}/brand-assignment`, data.sendData)
    }
  },

  // 회원 관리 - 역할 관리
  roleManagement() {
    return {
      getWorkplaceRoles: data =>
        authRequest.get(`/api/v1/work-places/${data.workplaceId}/roles`, { params: data.sendData }),
      deleteRole: data => authRequest.delete(`/api/v1/roles/${data.id}`),
      patchRole: data => authRequest.patch(`/api/v1/roles/${data.id}`, data.sendData)
    }
  },

  // 회원 관리 - 상담사 근태 관리
  agentManagement() {
    return {
      getWorkingStatusList: data => authRequest.get(`/api/v1/form/working-status`, { params: data.sendData }),
      getAgents: data => authRequest.get(`/api/v2/agents`, { params: data.sendData }),
      getWorkingHistories: data => authRequest.get(`/api/v1/working-histories`, { params: data.sendData })
    }
  },

  // 회원 관리 - 보안 관리
  securityManagement() {
    return {
      getWorkplaceSecurityOption: data =>
        authRequest.get(`/api/v1/work-places/${data.workplaceId}/work-places-security`, { params: data.sendData }),
      patchWorkplaceSecurityOption: data =>
        authRequest.patch(`/api/v1/work-places-infos/${data.workplaceId}`, data.sendData),
      patchWorkplaceWhiteIpOption: data =>
        authRequest.patch(`/api/v1/service/work-places/${data.workplaceId}/white-ip`, data.sendData),
      getQRAccountList: data =>
        authRequest.get(`/api/v1/work-places/${data.workplaceId}/accounts`, { params: data.sendData }),
      patchQRReset: data => authRequest.patch(`/api/v1/accounts/${data.accountId}/otp-reset`, data.sendData)
    }
  }
}

export default api
