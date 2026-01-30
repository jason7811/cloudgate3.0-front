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
   * - Redux에 사용자 정보 저장
   * - 로딩 상태 종료
   */
  const applyLoginResult = useCallback(
    async loginResponse => {
      const { token, refreshToken, detail: userData } = loginResponse

      // 1. 토큰을 로컬 스토리지에 저장
      secureLocalStorage.setItem('token', token)

      if (refreshToken) {
        secureLocalStorage.setItem('refreshToken', refreshToken)
      }

      // 2. baseApi의 authRequest에 토큰 업데이트 (axios 인스턴스 기본 헤더에 토큰 설정)
      if (token) {
        try {
          const baseApi = await import('@/api/baseApi')

          baseApi.default.tokenUpdate(token)
        } catch (e) {
          console.error('baseApi 토큰 업데이트 실패:', e)
        }
      }

      // 3. Redux 스토어에 사용자 정보 저장
      dispatch(userInfo(userData))

      // 4. 로딩 상태 종료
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
