'use client'

// ** React Imports
import { createContext, useEffect, useState } from 'react'

// ** Next Import (App Router용)
import { useRouter, usePathname, useSearchParams } from 'next/navigation'

// ** Redux Imports
import { useDispatch } from 'react-redux'
import secureLocalStorage from 'react-secure-storage'

// ** API & Store Imports
import api from '@/api'
import { userInfo } from '@/store/userInfoSlice'
import { authState } from '@/store/authStateSlice'

/**
 * AuthContext의 기본값 정의
 */
const defaultProvider = {
  user: null,                     // 사용자 정보
  loading: true,                  // 로딩 상태
  setUser: () => null,            // 사용자 정보 설정
  setLoading: () => Boolean,      // 로딩 상태 설정
  login: () => Promise.resolve(), // 로그인
  logout: () => Promise.resolve() // 로그아웃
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
  const [user, setUser] = useState(defaultProvider.user)          // 현재 로그인한 사용자 정보
  const [loading, setLoading] = useState(defaultProvider.loading) // 로딩 상태

  // ** Next.js Hooks
  const router = useRouter()              // 라우터 객체 (페이지 이동용)
  const pathname = usePathname()          // 현재 경로
  const searchParams = useSearchParams()  // URL 쿼리 파라미터
  const dispatch = useDispatch()          // Redux dispatch 함수

  // ** 컴포넌트 마운트 시 실행
  useEffect(() => {
    const storedToken = secureLocalStorage.getItem('token') // 로컬 스토리지에서 토큰 가져오기

    // 토큰이 있으면 사용자 정보 조회
    if (storedToken) {
      handleFindUser()
    } 
    // 토큰이 없으면 로딩 종료하고 로그아웃 처리
    else {
      setLoading(false)
      handleLogout()
    }
  }, [])

  //* 로그인 처리 함수
  const handleLogin = (params, errorCallback) => {
    api
      .auth()
      .login({
        email: params.email,
        password: params.password
      })
      .then(res => {
        const userData = res.data.detail // 서버에서 받은 사용자 정보

        // 1. 토큰을 로컬 스토리지에 저장
        secureLocalStorage.setItem('token', res.data.token)
        
        // 2. Redux 스토어에 사용자 정보 저장
        dispatch(userInfo(userData))
        
        // 3. 로컬 상태에 사용자 정보 저장
        setUser(userData)

        // 4-1. 리다이렉트 URL 결정
        const returnUrl = searchParams.get('returnUrl') // URL 파라미터에서 리턴 URL 가져오기
        const redirectURL = returnUrl && returnUrl !== '/' ? returnUrl : '/' // 기본값은 홈페이지

        // 4-2. 로그인 성공 후 페이지 이동
        router.replace(redirectURL)
      })
      .catch(err => {
        console.log('login failed', err)
        // 로그인 실패 시 에러 콜백 실행
        if (errorCallback) errorCallback(err)
      })
  }

  //* 로그아웃 처리 함수
  const handleLogout = type => {
    
    // 사용자 정보 초기화
    setUser(null)
    
    // 로컬 스토리지에서 토큰 제거
    secureLocalStorage.removeItem('token')
    secureLocalStorage.removeItem('refreshToken')

    // case 1 : 토큰 에러로 인한 로그아웃
    if (type === 'tokenError') {
      dispatch(authState('expired')) // Redux에 세션 만료 상태 저장
      router.push('/login') // 로그인 페이지로 이동
    } 
    
    // case 2 : 중복 로그인으로 인한 로그아웃
    else if (type === 'duplicateLogin') {
      dispatch(authState('conflict')) // Redux에 충돌 상태 저장
      router.push('/login') // 로그인 페이지로 이동
    } 
    
    // case 3 : 일반 로그아웃
    else {
      // 현재 페이지가 인증이 필요한 페이지인 경우에만 로그인 페이지로 이동
      if (pathname !== '/login' && pathname !== '/forgot-password' && pathname !== '/register') {
        router.replace('/login')
      }
    }
  }

  //* 사용자 정보 조회 함수
  const handleFindUser = () => {
    api
      .auth()
      .findUser()
      .then(res => {
        const userData = res.data.detail // 서버에서 받은 사용자 정보

        // 1. 토큰 갱신 (새로운 토큰이 있을 수 있음)
        secureLocalStorage.setItem('token', res.data.token)
        
        // 2. Redux 스토어에 사용자 정보 저장
        dispatch(userInfo(userData))
        
        // 3. 로컬 상태에 사용자 정보 저장
        setUser(userData)
        
        // 4. 로딩 상태 종료
        setLoading(false)
      })
      .catch(() => {
        // 토큰이 유효하지 않거나 사용자 정보 조회 실패
        setLoading(false)
        handleLogout('tokenError') // 토큰 에러로 로그아웃 처리
      })
  }


  //* 컨텍스트에 제공할 값들
  const values = {
    user,                // 현재 사용자 정보
    loading,             // 로딩 상태
    setUser,             // 사용자 정보 설정
    setLoading,          // 로딩 상태 설정
    login: handleLogin,  // 로그인
    logout: handleLogout // 로그아웃
  }

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>
}

export { AuthContext, AuthProvider }
