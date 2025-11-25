'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useDispatch } from 'react-redux'
import secureLocalStorage from 'react-secure-storage'

import { setLoading } from '@/store/authStateSlice'

/**
 * 앱 초기화 시 인증 상태를 확인하는 훅
 * 토큰이 없으면 로그인 페이지로 리다이렉트
 */
export const useAuthInit = () => {
  const router = useRouter()
  const pathname = usePathname()
  const dispatch = useDispatch()

  useEffect(() => {
    const storedToken = secureLocalStorage.getItem('token')

    // 토큰이 있으면 로딩 종료
    if (storedToken) {
      dispatch(setLoading(false))
    }
    // 토큰이 없으면 로딩 종료하고 로그인 페이지로 리다이렉트
    else {
      dispatch(setLoading(false))

      // 공개 라우트가 아니면 로그인 페이지로 이동
      const publicRoutes = ['/login', '/change-password', 'find-account', '/signup', '/2fa']
      const isPublicRoute = publicRoutes.some(route => pathname === route || pathname?.startsWith(route + '/'))

      if (!isPublicRoute) {
        router.replace('/login')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
