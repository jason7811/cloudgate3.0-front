'use client'

import { useEffect, useRef, useState } from 'react'

import { useRouter, usePathname } from 'next/navigation'

import secureLocalStorage from 'react-secure-storage'

const BASE_PATH =
  typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_BASEPATH ? process.env.NEXT_PUBLIC_BASEPATH : ''

const getLoginPath = () => `${BASE_PATH}/login`.replace(/\/+/g, '/')
const getDashboardPath = () => `${BASE_PATH}/dashboard`.replace(/\/+/g, '/')

export default function RootPage() {
  const router = useRouter()
  const pathname = usePathname()
  const didRedirect = useRef(false)
  const [showFallback, setShowFallback] = useState(false)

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
      router.replace('/dashboard')
      const fallback = () => {
        if (typeof window !== 'undefined' && !window.location.pathname.endsWith('/dashboard')) {
          window.location.href = getDashboardPath()
        }
      }
      const t = setTimeout(fallback, 1500)
      return () => clearTimeout(t)
    }

    // URL이 이미 /login이면 스테이징에서 index.html이 루트로 로드된 경우 → replace로 라우트만 전환 (화면 막지 않음)
    const urlIsLogin =
      typeof window !== 'undefined' && window.location.pathname.replace(/\/$/, '').endsWith('/login')
    router.replace('/login')
    if (urlIsLogin) {
      // 라우터 전환만 하고 로딩 문구 안 보이게 함
      return
    }
    // URL이 / 인 경우에만 1.5초 후 full-page fallback
    const t = setTimeout(() => {
      if (typeof window !== 'undefined' && !window.location.pathname.endsWith('/login')) {
        setShowFallback(true)
        window.location.href = getLoginPath()
      }
    }, 1500)
    return () => clearTimeout(t)
  }, [router])

  // URL이 /login인데 루트 페이지가 보이는 경우: null로 두어 라우터가 로그인 화면으로 전환되도록 함
  if (typeof window !== 'undefined' && pathname !== '/') {
    return null
  }
  if (showFallback) {
    return <div>loading...</div>
  }
  return null
}
