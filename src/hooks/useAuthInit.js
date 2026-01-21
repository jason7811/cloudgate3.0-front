'use client'

import { useEffect } from 'react'

import { useRouter } from 'next/navigation'

import { useDispatch } from 'react-redux'
import secureLocalStorage from 'react-secure-storage'

import { setLoading } from '@/store/authStateSlice'

/**
 * 대시보드 레이아웃에서 인증 상태를 확인하는 훅
 * (dashboard) 레이아웃에서만 사용되므로 공개 라우트 체크 불필요
 * 토큰이 없으면 로그인 페이지로 리다이렉트
 */
export const useAuthInit = () => {
  const router = useRouter()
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
      router.replace('/login')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
