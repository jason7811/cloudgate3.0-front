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

    // 로그인으로 보낼 때 full-page 이동으로 확실히 전환 (스테이징에서 router.push만으로 안 넘어가는 경우 대비)
    if (typeof window !== 'undefined') {
      window.location.href = getLoginPath()
    } else {
      router.push('/login')
    }
  }, [router])

  return <div>loading...</div>
}
