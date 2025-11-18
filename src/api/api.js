import { authRequest, noAuthRequest, authMultiPartRequest } from './baseApi'

/**
 * API 클라이언트
 *  */
const api = {
  auth: {
    login: data => noAuthRequest.post('/auth/login', data),
    logout: data => authRequest.post('/auth/logout', data),
    signupOwner: data => noAuthRequest.post('/api/v1/work-places/join', data),
    signupInvite: data => noAuthRequest.patch(`/api/v1/accounts/${data.accountId}/invitation`, data),
    duplicationCheck: data => noAuthRequest.get('/api/v1/accounts/duplication', data)
  }
}

export default api
