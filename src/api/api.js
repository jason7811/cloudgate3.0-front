import { authRequest, noAuthRequest, authMultiPartRequest } from './baseApi'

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
      signupInvite: data => noAuthRequest.patch(`/api/v1/accounts/${data.accountId}/invitation`, data),
      menus: () => authRequest.get('/api/v1/my/menus')
    }
  }
}

export default api
