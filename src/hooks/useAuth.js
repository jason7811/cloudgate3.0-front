'use client'

import { useCallback } from 'react'

import { useRouter, usePathname } from 'next/navigation'

import { useDispatch } from 'react-redux'
import secureLocalStorage from 'react-secure-storage'
import { jwtDecode } from 'jwt-decode'

import api from '@/api'
import { userInfo } from '@/store/userInfoSlice'
import { authState, setLoading } from '@/store/authStateSlice'
import { setAgentAuthority } from '@/store/workplaceSlice'

/**
 * 인증 관련 액션을 제공하는 커스텀 훅
 *
 * Redux를 사용하여 인증 상태를 관리하고,
 * 로그인/로그아웃 관련 함수를 제공합니다.
 */
export const useAuth = () => {
  const router = useRouter()
  const pathname = usePathname()
  const dispatch = useDispatch()

  /**
   * 로그인 성공 시 공통 처리
   * - 토큰 저장
   * - 토큰이 정상이면 바로 GET /api/v1/accounts/{accountId} 호출 후 Redux에만 저장 (accountId = token.details.accountId)
   * - 로딩 상태 종료
   */
  const applyLoginResult = useCallback(
    async loginResponse => {
      const { token, refreshToken, detail } = loginResponse

      // 1. 토큰을 로컬 스토리지에 저장
      secureLocalStorage.setItem('token', token)

      if (refreshToken) {
        secureLocalStorage.setItem('refreshToken', refreshToken)
      }

      // 2. baseApi의 authRequest에 토큰 업데이트 (이후 getAccount 호출 시 헤더에 토큰 포함)
      if (token) {
        try {
          const baseApi = await import('@/api/baseApi')

          baseApi.default.tokenUpdate(token)
        } catch (e) {
          console.error('baseApi 토큰 업데이트 실패:', e)
        }
      }

      // 3. 토큰이 정상이면 바로 GET /api/v1/accounts/{accountId} 호출하여 Redux에 저장
      if (!token) {
        dispatch(setLoading(false))
        return
      }

      // 토큰 구조: { sub, details: "{ \"accountId\", \"agentId\", ... }", iss, iat, exp } → details 파싱 후 accountId, agentId 사용
      let accountId = null
      let agentIdFromToken = null
      try {
        const decoded = jwtDecode(token)
        const details =
          typeof decoded.details === 'string' ? JSON.parse(decoded.details || '{}') : decoded.details || {}
        accountId = details.accountId
        agentIdFromToken = details.agentId != null ? details.agentId : undefined
      } catch (e) {
        console.warn('applyLoginResult: token decode/parse 실패 ->', e?.message ?? e)
      }

      if (!accountId) {
        console.warn('applyLoginResult: accountId를 찾을 수 없음 (token.details 또는 loginResponse.detail 확인)')
        dispatch(setLoading(false))
        return
      }

      try {
        const res = await api.auth().getAccount({ accountId })
        const maybeBody = res?.data ?? res
        const accountData = maybeBody?.data ?? maybeBody

        if (accountData) {
          dispatch(
            userInfo({
              ...accountData,
              agentId: agentIdFromToken ?? accountData.agentId ?? null
            })
          )
        }
      } catch (e) {
        console.warn('applyLoginResult: getAccount 실패 ->', e?.message ?? e)
      }

      dispatch(setLoading(false))
    },
    [dispatch]
  )

  /**
   * 서버 로그아웃 API 호출
   */
  const callLogoutAPI = useCallback(async token => {
    if (!token) return

    try {
      const decoded = jwtDecode(token)
      const details = JSON.parse(decoded.details || '{}')
      const accountId = details?.accountId || decoded.accountId

      await api.auth().logout({ accountId })
    } catch (error) {
      // 로그아웃 API 실패해도 무시 (이미 로그아웃 상태이므로)
    }
  }, [])

  /**
   * 로그아웃 처리 함수
   * @param {string} type - 'tokenError' | 'duplicateLogin' | undefined
   */
  const logout = useCallback(
    async type => {
      // 로그아웃 전 토큰 확인 (서버 API 호출을 위해 토큰이 필요하므로 먼저 가져옴)
      const tokenBefore = secureLocalStorage.getItem('token')

      // 서버에 로그아웃 API 호출 (토큰 제거 전에 호출해야 함)
      await callLogoutAPI(tokenBefore)

      // 로컬 스토리지에서 토큰 제거
      secureLocalStorage.removeItem('token')
      secureLocalStorage.removeItem('refreshToken')
      // 로컬스토리지에 저장된 권한 정보 제거
      try {
        secureLocalStorage.removeItem('agent-authority')
      } catch (e) {
        try {
          localStorage.removeItem('agent-authority')
        } catch (_) {}
      }

      // 티켓 목록·상세 복원용 sessionStorage 제거 (다음 로그인 시 깨끗한 상태)
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('ticketList_returningToList')
          sessionStorage.removeItem('ticketList_page_all')
          sessionStorage.removeItem('ticketList_page_my')
        }
      } catch (_) {}

      // case 1 : 토큰 에러로 인한 로그아웃
      if (type === 'tokenError') {
        dispatch(authState('expired'))
        router.push('/login')
      }

      // case 2 : 중복 로그인으로 인한 로그아웃
      else if (type === 'duplicateLogin') {
        dispatch(authState('conflict'))
        router.push('/login')
      }

      // case 3 : 일반 로그아웃
      else {
        // Redux 상태 초기화
        dispatch(userInfo(null))
        // workplace 권한 초기화
        dispatch(
          setAgentAuthority({
            accountId: null,
            brandInfos: [],
            menus: {},
            workplace: {}
          })
        )
        dispatch(authState(null))
        dispatch(setLoading(false))

        // 현재 페이지가 인증이 필요한 페이지인 경우에만 로그인 페이지로 이동
        const publicRoutes = ['/login', '/change-password', 'find-account', '/signup', '/2fa']
        const isPublicRoute = publicRoutes.some(route => pathname === route || pathname?.startsWith(route + '/'))

        if (!isPublicRoute) {
          router.replace('/login')
        }
      }
    },
    [dispatch, router, pathname, callLogoutAPI]
  )

  return {
    applyLoginResult,
    logout
  }
}
