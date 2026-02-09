import { authRequest, noAuthRequest, authMultiPartRequest } from './baseApi'

/**
 * API 클라이언트
 * - /api/v1/my/menus 는 auth().menus() 로만 호출하고, 결과는 Redux(workplaceSlice) + localStorage에 저장 후 재사용
 */
const api = {
  auth() {
    return {
      login: data => noAuthRequest.post('/auth/login', data),
      logout: data => noAuthRequest.post('/auth/logout', data),
      forceLogin: data => noAuthRequest.post('/api/v2/external/forceLogout', data),
      refresh: () => noAuthRequest.post('/auth/v2/refresh'),
      signupOwner: data => noAuthRequest.post('/api/v1/work-places/join', data),
      signupInvite: data => noAuthRequest.patch(`/api/v1/accounts/${data.accountId}/invitation`, data),
      menus: () => authRequest.get('/api/v1/my/menus'),
      getAccount: data => authRequest.get(`/api/v1/accounts/${data.accountId}`)
    }
  },
  getWorkplaceInfo() {
    return {
      getAgentStatusInfo: () => authRequest.get('/api/v1/my/status-info'),
      getAgentWorkingInfo: () =>
        authRequest.get('/api/v1/form/working-status', { params: { workingStatusSearchType: 'HEADER' } }),
      getBannerInfo: () => authRequest.get('/api/v1/banners'),
      getSystemNoticeInfo: data => authRequest.get('/api/v2/system-notices', { params: data.sendData }),
      getNoticeInfo: data => authRequest.get('/api/v1/my/notices', { params: data.sendData }),
      getTalkSummaryInfo: () => authRequest.get('/api/v1/dashboard/total-talk-summary'),
      getAgentSummaryInfo: () => authRequest.get('/api/v1/dashboard/today-agent-summary')
    }
  }
}

export default api
