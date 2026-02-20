import { authRequest } from './baseApi'

/**
 * SearchFilterBox(SearchFilterBoxNew) 및 그 내부 컴포넌트에서 사용하는 API만 모은 클라이언트
 * - AgentSearch: search().getAgents
 * - TagSearch: search().getTags
 * - ConsultationType: search().getTaskTypes, search().searchTaskTypes
 */
const api = {
  // 검색 필터 공통 (담당자·태그·상담유형 등)
  search() {
    return {
      getAgents: data =>
        authRequest.get(`/api/v3/brands/${data.brandId}/agents`, { params: data.sendData }),
      getTaskTypes: data =>
        authRequest.get(`/gateway/v3/tickets/brands/${data.brandId}/task-types`, {
          ...(data.sendData && { params: data.sendData })
        }),
      searchTaskTypes: data =>
        authRequest.get('/gateway/v3/tickets/task-types', { params: data.sendData }),
      getTags: data =>
        authRequest.get(`/gateway/v3/tickets/brands/${data.brandId}/tags`, { params: data.sendData })
    }
  }
}

export default api
