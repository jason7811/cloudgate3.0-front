'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useDispatch, useSelector } from 'react-redux'
import secureLocalStorage from 'react-secure-storage'
import { jwtDecode } from 'jwt-decode'

import baseApi from '@/api/baseApi'
import { userInfo } from '@/store/userInfoSlice'
import { setLoading } from '@/store/authStateSlice'

/**
 * AuthProvider
 * - 페이지 로드(새로고침) 시 로컬 스토리지에 저장된 토큰을 확인
 * - 토큰이 있으면 baseApi에 토큰을 세팅하고 Redux에 사용자 정보를 채움
 * - 토큰이 없으면 로그인 페이지로 리다이렉트
 * - 초기화가 완료될 때까지 children을 렌더링하지 않음 (깜빡임 방지)
 */
export default function AuthProvider({ children }) {
  const router = useRouter()
  const pathname = usePathname()
  const dispatch = useDispatch()
  const loading = useSelector(state => state.authState.loading)

  useEffect(() => {
    dispatch(setLoading(true))

    const token = secureLocalStorage.getItem('token')

    // 공개 라우트: 로그인/회원가입/찾기 등은 리다이렉트 대상이 아님
    const publicRoutes = ['/login', '/change-password', '/find-account', '/signup', '/otp']
    const isPublic = publicRoutes.some(route => pathname === route || pathname?.startsWith(route + '/'))

    if (token) {
      try {
        // baseApi의 axios 인스턴스에 토큰 세팅
        baseApi.tokenUpdate(token)

        // 토큰에서 사용자 정보 추출
        let decoded = null
        try {
          decoded = jwtDecode(token)
        } catch (e) {
          decoded = null
        }

        const details = decoded?.details ? JSON.parse(decoded.details || '{}') : null

        // Redux에 사용자 정보 저장 (가능한 필드만 채움)
        const userPayload = details || decoded || null
        if (userPayload) dispatch(userInfo(userPayload))
      } catch (e) {
        console.error('AuthProvider initialization error:', e)
      } finally {
        dispatch(setLoading(false))
      }
    } else {
      // 공개 라우트가 아니면 로그인 페이지로 이동 (로딩 상태 유지)
      if (!isPublic) {
        router.replace('/login')
      } else {
        // 공개 라우트면 로딩 완료
        dispatch(setLoading(false))
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  // 초기화 중일 때는 빈 화면 표시 (깜빡임 방지)
  if (loading) {
    return null
  }

  return children
}
