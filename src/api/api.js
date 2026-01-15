import { get } from 'react-hook-form'
import { authRequest, noAuthRequest, authMultiPartRequest } from './baseApi'
import { parseParameter } from 'next/dist/shared/lib/router/utils/route-regex'
import { data } from 'autoprefixer'

/**
 * API 클라이언트
 *  */
const api = {
  auth() {
    return {
      login: data => noAuthRequest.post('/auth/login', data),
      logout: data => noAuthRequest.post('/auth/logout', data),
      forceLogin: data => noAuthRequest.post('/api/v2/external/forceLogout', data),
      refresh: () => noAuthRequest.post('/auth/v2/refresh'),
      signupOwner: data => noAuthRequest.post('/api/v1/work-places/join', data),
      signupInvite: data => noAuthRequest.patch(`/api/v1/accounts/${data.accountId}/invitation`, data)
    }
  },
  getWorkplaceInfo() {
    return {
      getWorkplaceInfoData: () => authRequest.get('/api/v1/my/menus'),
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
