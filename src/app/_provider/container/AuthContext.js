'use client'

// ** React Imports
import { createContext, useEffect, useState, useCallback } from 'react'

// ** Next Import (App Router용)
import { useRouter, usePathname } from 'next/navigation'

// ** Redux Imports
import { useDispatch } from 'react-redux'
import secureLocalStorage from 'react-secure-storage'
import { jwtDecode } from 'jwt-decode'

// ** API & Store Imports
import api from '@/api'
import { userInfo } from '@/store/userInfoSlice'
import { authState } from '@/store/authStateSlice'

/**
 * AuthContext의 기본값 정의
 */
const defaultProvider = {
  user: null, // 사용자 정보
  loading: true, // 로딩 상태
  setUser: () => null, // 사용자 정보 설정
  setLoading: () => Boolean, // 로딩 상태 설정
  login: () => Promise.resolve(), // 로그인
  logout: () => Promise.resolve(), // 로그아웃
  applyLoginResult: _loginResponse => {}
}

/**
 * 인증 컨텍스트 생성
 */
const AuthContext = createContext(defaultProvider)

/**
 * 인증 프로바이더 컴포넌트
 *
 * 애플리케이션의 인증 상태를 관리하는 프로바이더 컴포넌트입니다.
 * 로그인, 로그아웃, 사용자 정보 관리 등의 기능을 제공합니다.
 *
 * 주요 기능:
 * - 사용자 인증 상태 관리
 * - 토큰 기반 인증 처리
 * - 자동 로그인 확인
 * - 세션 만료 처리
 * - 중복 로그인 방지
 * - 라우팅 처리
 *
 */
const AuthProvider = ({ children }) => {
  // ** States
  const [user, setUser] = useState(defaultProvider.user) // 현재 로그인한 사용자 정보
  const [loading, setLoading] = useState(defaultProvider.loading) // 로딩 상태

  // ** Next.js Hooks
  const router = useRouter() // 라우터 객체 (페이지 이동용)
  const pathname = usePathname() // 현재 경로
  const dispatch = useDispatch() // Redux dispatch 함수

  // ** 컴포넌트 마운트 시 실행
  useEffect(() => {
    const storedToken = secureLocalStorage.getItem('token') // 로컬 스토리지에서 토큰 가져오기

    // 토큰이 있으면 로딩 종료 (기존 로직: 토큰만 확인)
    if (storedToken) {
      setLoading(false)
    }
    // 토큰이 없으면 로딩 종료하고 로그아웃 처리
    else {
      setLoading(false)
      handleLogout()
    }
  }, [])

  //* 로그인 성공 시 공통 처리 (기존 코드의 setLogin 로직)
  const applyLoginResult = useCallback(
    loginResponse => {
      const { token, refreshToken, detail: userData } = loginResponse

      // 1. 토큰을 로컬 스토리지에 저장
      secureLocalStorage.setItem('token', token)
      if (refreshToken) {
        secureLocalStorage.setItem('refreshToken', refreshToken)
      }

      // 2. Redux 스토어에 사용자 정보 저장
      dispatch(userInfo(userData))

      // 3. 로컬 상태에 사용자 정보 저장
      setUser(userData)

      // 4. 로딩 상태 종료
      setLoading(false)
    },
    [dispatch]
  )

  //* 로그인 처리 함수
  const handleLogin = useCallback(
    async (params, errorCallback) => {
      const { default: api } = await import('@/api')

      try {
        const res = await api.auth().login({
          loginId: params.loginId,
          password: params.password,
          isAdminLogin: false
        })

        applyLoginResult(res.data)
      } catch (err) {
        if (errorCallback) errorCallback(err)
      }
    },
    [applyLoginResult]
  )

  //* 서버 로그아웃 API 호출 (공통 함수)
  const callLogoutAPI = async token => {
    if (!token) return

    try {
      const decoded = jwtDecode(token)
      const details = JSON.parse(decoded.details || '{}')
      const accountId = details?.accountId || decoded.accountId

      await api.auth().logout({ accountId })
    } catch (error) {
      // 로그아웃 API 실패해도 무시 (이미 로그아웃 상태이므로)
    }
  }

  //* 로그아웃 처리 함수
  const handleLogout = async type => {
    // 로그아웃 전 토큰 확인 (서버 API 호출을 위해 토큰이 필요하므로 먼저 가져옴)
    const tokenBefore = secureLocalStorage.getItem('token')

    // 사용자 정보 초기화
    setUser(null)

    // 서버에 로그아웃 API 호출 (토큰 제거 전에 호출해야 함)
    await callLogoutAPI(tokenBefore)

    // 로컬 스토리지에서 토큰 제거
    secureLocalStorage.removeItem('token')
    secureLocalStorage.removeItem('refreshToken')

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
      dispatch(authState(null))

      // 현재 페이지가 인증이 필요한 페이지인 경우에만 로그인 페이지로 이동
      const publicRoutes = ['/login', '/change-password', 'find-account', '/signup', '/2fa']
      const isPublicRoute = publicRoutes.some(route => pathname === route || pathname?.startsWith(route + '/'))

      if (!isPublicRoute) {
        router.replace('/login')
      }
    }
  }

  //* 컨텍스트에 제공할 값들
  const values = {
    user, // 현재 사용자 정보
    loading, // 로딩 상태
    setUser, // 사용자 정보 설정
    setLoading, // 로딩 상태 설정
    login: handleLogin, // 로그인
    logout: handleLogout, // 로그아웃
    applyLoginResult
  }

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>
}

export { AuthContext, AuthProvider }
