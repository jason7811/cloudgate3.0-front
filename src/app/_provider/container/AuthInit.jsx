'use client'

import { useAuthInit } from '@/hooks/useAuthInit'

/**
 * 앱 초기화 시 인증 상태를 확인하는 컴포넌트
 * 토큰이 없으면 로그인 페이지로 리다이렉트
 */
export const AuthInit = () => {
  useAuthInit()

  return null
}
