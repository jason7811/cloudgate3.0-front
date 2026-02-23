'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useDispatch, useSelector } from 'react-redux'
import secureLocalStorage from 'react-secure-storage'
import { jwtDecode } from 'jwt-decode'

import baseApi from '@/api/baseApi'
import { userInfo } from '@/store/userInfoSlice'
import { authState, setLoading } from '@/store/authStateSlice'
import { setAgentAuthority } from '@/store/workplaceSlice'

/**
 * AuthProvider
 * - 페이지 로드(새로고침) 시 로컬 스토리지에 저장된 토큰을 확인
 * - 토큰이 있으면 baseApi에 토큰 세팅 후 GET /api/v1/accounts/{accountId} 호출하여 Redux에 계정 정보 저장
 * - 토큰이 없으면 로그아웃과 동일하게 로컬 스토리지·Redux를 비우고 로그인 페이지로 리다이렉트
 * - 초기화가 완료될 때까지 children을 렌더링하지 않음 (깜빡임 방지)
 */
export default function AuthProvider({ children }) {
  const router = useRouter()
  const pathname = usePathname()
  const dispatch = useDispatch()
  const loading = useSelector(state => state.authState.loading)
  const userInfoFromRedux = useSelector(state => state.userInfo.info)

  useEffect(() => {
    dispatch(setLoading(true))

    const token = secureLocalStorage.getItem('token')

    // 공개 라우트: 로그인/회원가입/찾기 등은 리다이렉트 대상이 아님
    // pathname이 null/undefined(초기 로드)일 때는 리다이렉트하지 않음 (무한 리다이렉트 방지)
    const publicRoutes = ['/login', '/change-password', '/find-account', '/signup', '/otp', '/himartapitest']
    const isPublic =
      pathname == null ||
      pathname === '' ||
      publicRoutes.some(route => pathname === route || pathname.startsWith(route + '/'))

    const runAuthCheck = async () => {
      if (token) {
        try {
          baseApi.tokenUpdate(token)

          // Redux에 userInfo가 이미 있으면 getAccount 생략 (메뉴 이동 시 반복 호출 방지)
          const hasUserInfo = userInfoFromRedux?.id != null || userInfoFromRedux?.name

          if (!hasUserInfo) {
            let accountData = null
            let agentIdFromToken = null
            try {
              const decoded = jwtDecode(token)
              const details =
                typeof decoded?.details === 'string' ? JSON.parse(decoded.details || '{}') : decoded?.details || {}
              const accountId = details.accountId
              agentIdFromToken = details.agentId != null ? details.agentId : undefined

              if (accountId) {
                const res = await baseApi.authRequest.get(`/api/v1/accounts/${accountId}`)
                const maybeBody = res?.data ?? res
                accountData = maybeBody?.data ?? maybeBody
              }
            } catch (e) {
              console.warn('AuthProvider: getAccount 실패 ->', e?.message ?? e)
            }
            if (accountData) {
              dispatch(
                userInfo({
                  ...accountData,
                  agentId: agentIdFromToken ?? accountData.agentId ?? null
                })
              )
            }
          }
        } catch (e) {
          console.error('AuthProvider initialization error:', e)
        } finally {
          dispatch(setLoading(false))
        }
      } else {
        // 토큰 없음: 로그아웃과 동일하게 로컬 스토리지·Redux 비우기
        secureLocalStorage.removeItem('token')
        secureLocalStorage.removeItem('refreshToken')
        try {
          secureLocalStorage.removeItem('agent-authority')
        } catch (e) {
          try {
            localStorage.removeItem('agent-authority')
          } catch (_) {}
        }
        dispatch(userInfo(null))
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

        if (!isPublic) {
          router.replace('/login')
        }
      }
    }

    runAuthCheck()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  // 초기화 중일 때는 빈 화면 표시 (깜빡임 방지)
  if (loading) {
    return null
  }

  return children
}
