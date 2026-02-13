'use client'

import { useEffect, useRef } from 'react'

import { useRouter } from 'next/navigation'

import secureLocalStorage from 'react-secure-storage'

const BASE_PATH =
  typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_BASEPATH ? process.env.NEXT_PUBLIC_BASEPATH : ''

const getLoginPath = () => `${BASE_PATH}/login`.replace(/\/+/g, '/')
const getDashboardPath = () => `${BASE_PATH}/dashboard`.replace(/\/+/g, '/')

export default function RootPage() {
  const router = useRouter()
  const didRedirect = useRef(false)

  useEffect(() => {
    if (didRedirect.current) return
    didRedirect.current = true

    let token = null
    try {
      if (typeof window !== 'undefined') {
        token = secureLocalStorage.getItem('token')
      }
    } catch {
      // 스테이징 등에서 storage 접근 실패 시 로그인으로
    }

    if (token) {
      router.push('/dashboard')
      // 스테이징 등에서 router가 동작하지 않을 수 있어 fallback
      const fallback = () => {
        if (typeof window !== 'undefined' && !window.location.pathname.endsWith('/dashboard')) {
          window.location.href = getDashboardPath()
        }
      }
      const t = setTimeout(fallback, 1500)
      return () => clearTimeout(t)
    }

    // 먼저 클라이언트 라우팅으로 이동 (full-page 이동 시 스테이징에서 / → /login → / 무한 리다이렉트 발생 가능)
    router.push('/login')
    if (typeof window !== 'undefined') {
      const fallback = () => {
        if (!window.location.pathname.endsWith('/login')) {
          window.location.href = getLoginPath()
        }
      }
      const t = setTimeout(fallback, 1500)
      return () => clearTimeout(t)
    }
  }, [router])

  return <div>loading...</div>
}
