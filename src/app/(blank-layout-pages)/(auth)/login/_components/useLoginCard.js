'use client'

import { useState, useEffect } from 'react'

import { useRouter, useSearchParams } from 'next/navigation'

import { useForm } from 'react-hook-form'
import { useSelector, useDispatch } from 'react-redux'

import { yupResolver } from '@hookform/resolvers/yup'

import api from '@/api'
import { useAuth } from '@/hooks/useAuth'
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'
import { writeSavedId } from '@/utils/storage/authStorage'
import { getErrorMessage } from '@/utils/errors/error-code'
import { useAlert } from '@/components/dialog/AlertTwc/useAlert'

export const DEFAULT_VALUES = {
  id: '',
  password: ''
}

// 아이디 저장 기본값
export const DEFAULT_SAVE_ID = {
  isSave: false,
  id: ''
}

const loginSchema = VALIDATION_SCHEMAS.login

export default function useLoginCard() {
  const authState = useSelector(state => state.authState.info) // Redux 인증 상태 ('expired', 'conflict' 등)
  const [saveCheckId, setSaveCheckId] = useState(DEFAULT_SAVE_ID) // 아이디 저장 체크박스 상태
  const { applyLoginResult } = useAuth() // Redux 기반 인증 액션 훅
  const router = useRouter() // 라우터 객체
  const searchParams = useSearchParams() // URL 쿼리 파라미터
  const dispatch = useDispatch() // Redux dispatch 함수
  const { alertOpen, alertMessage, showAlert, closeAlert } = useAlert() // 알림 표시 함수

  // React Hook Form 설정
  const form = useForm({
    defaultValues: DEFAULT_VALUES, // 초기 폼 값 (id: '', password: '')
    mode: 'onBlur', // onBlur 시점에 유효성 검사 실행
    resolver: yupResolver(loginSchema) // yup 스키마를 통한 유효성 검사
  })

  // 폼 제어 객체 및 상태
  const {
    control,
    setValue,
    handleSubmit,
    watch,
    formState: { errors }
  } = form

  // 폼 필드 실시간 감시 (실시간 값 추적)
  const watchId = watch('id') // 아이디 필드 값 감시
  const watchPassword = watch('password') // 비밀번호 필드 값 감시

  // -----------------------------
  // 1. 실제 로그인 submit 로직
  // -----------------------------
  const onSubmit = async ({ id, password }) => {
    console.log('로그인 시도:', { id, password })
    console.log('아이디 저장 여부:', saveCheckId)
    // 아이디 저장
    writeSavedId(saveCheckId.isSave ? { isSave: true, id } : DEFAULT_SAVE_ID)

    return

    try {
      // 1) 먼저 일반 로그인 시도
      const loginResponse = await api.auth().login({
        loginId: id,
        password,
        isAdminLogin: false
      })

      // 2) 로그인 성공 시 공통 처리 (토큰 저장, Redux, setUser 등)
      await applyLoginResult(loginResponse.data)

      // 3) menus API 호출 및 콘솔 로그
      try {
        const menusResponse = await api.auth().menus()

        console.log('=== 로그인 후 Menus API 호출 성공 ===')
        console.log('Menus 데이터:', menusResponse.data)

        // Vue와 동일하게 localStorage에 저장
        if (typeof window !== 'undefined' && menusResponse.data) {
          try {
            localStorage.setItem('agent-authority', JSON.stringify(menusResponse.data))
            console.log('agent-authority가 localStorage에 저장되었습니다.')
          } catch (e) {
            console.error('localStorage 저장 실패:', e)
          }
        }
      } catch (menusError) {
        console.error('=== 로그인 후 Menus API 호출 실패 ===')
        console.error('에러:', menusError)
        console.error('에러 응답:', menusError.response)
        console.error('에러 상태:', menusError.response?.status)
        console.error('에러 데이터:', menusError.response?.data)
      }

      // 4) 리다이렉트 URL 처리 (Vue의 this.$router.push와 동일 역할)
      const returnUrl = searchParams.get('returnUrl')
      const redirectURL = returnUrl && returnUrl !== '/' ? returnUrl : '/dashboard'

      router.replace(redirectURL)

      // menus?
    } catch (loginError) {
      // 에러 응답 구조 파싱 (구형/신규 모두 지원)
      const responseData = loginError?.response?.data || loginError || {}
      const errorData = responseData.error || responseData

      // 에러 코드 추출
      const errorCode = errorData.code || responseData.code || responseData.errorCode

      // -----------------------------
      // 1. OTP 관련 에러 처리 (숫자 변환 전에 처리)
      // -----------------------------
      if (
        errorCode === 'NEED_OTP_AUTHENTICATION' ||
        errorCode === 'NEED_OTP_EMAIL_CONFIRM' ||
        errorCode === 'NEED_OTP_AUTHY_RESISTER'
      ) {
        // 에러 응답 데이터 추출
        const otpData = errorData.data || {}

        // OTP 데이터를 세션 스토리지에 저장
        if (Object.keys(otpData).length > 0) {
          sessionStorage.setItem('otpData', JSON.stringify(otpData))
        }

        // NEED_OTP_AUTHENTICATION: type에 따라 EmailStep2 또는 AuthyStep2로 이동
        if (errorCode === 'NEED_OTP_AUTHENTICATION') {
          const otpType = otpData.type || 'EMAIL'

          if (otpType === 'EMAIL') {
            router.push('/otp/email?step=2')
          } else if (otpType === 'AUTHY') {
            router.push('/otp/authy?step=1')
          }

          return
        }

        // NEED_OTP_EMAIL_CONFIRM: EmailStep1로 이동
        if (errorCode === 'NEED_OTP_EMAIL_CONFIRM') {
          router.push('/otp/email?step=1')

          return
        }

        // NEED_OTP_AUTHY_RESISTER: AuthyStep1로 이동
        if (errorCode === 'NEED_OTP_AUTHY_RESISTER') {
          router.push('/otp/authy?step=1')

          return
        }
      }

      // 에러 코드를 숫자로 변환
      let code = errorCode

      if (code && typeof code === 'string' && !isNaN(code)) {
        code = parseInt(code, 10)
      }

      if (!code && code !== 0) {
        code = undefined
      }

      // 에러 메시지 가져오기
      const errorMessage = getErrorMessage('login', code)

      // -----------------------------
      // 2. 중복 로그인 처리 (에러 코드: 6006 또는 DUPLICATION_ACCESS_EXCEPTION)
      // -----------------------------
      if (
        code === 6006 ||
        errorData.code === 'DUPLICATION_ACCESS_EXCEPTION' ||
        code === 'DUPLICATION_ACCESS_EXCEPTION'
      ) {
        // 에러 응답에서 tokenKey 추출 (여러 경로 확인)
        const tokenKey =
          errorData.data?.tokenKey ||
          errorData.tokenKey ||
          responseData.data?.tokenKey ||
          responseData.tokenKey ||
          loginError?.data?.tokenKey

        const alertData = {
          title: '중복 로그인',
          message: '이미 다른 곳에서 로그인 중입니다.\n강제로 로그인하시겠습니까?',
          process: 'duplicateLogin',
          useCancel: true,
          onConfirm: async () => {
            try {
              // 1. forceLogin API 호출
              let forceLoginResponse

              if (tokenKey) {
                forceLoginResponse = await api.auth().forceLogin({
                  loginId: id,
                  password: password,
                  isAdminLogin: false,
                  tokenKey: tokenKey
                })
              } else {
                forceLoginResponse = await api.auth().forceLogin({ loginId: id })
              }

              // 2. forceLogin 응답 확인
              const forceLoginData = forceLoginResponse?.data || {}
              const forceLoginCode = forceLoginData.code || forceLoginData.error?.code

              // forceLogin 성공 (code === 0 또는 성공 응답)
              if (forceLoginCode === 0 || forceLoginCode === 2000 || !forceLoginCode) {
                // 3. forceLogin 성공 후 다시 로그인 시도
                const retryResponse = await api.auth().login({
                  loginId: id,
                  password,
                  isAdminLogin: false
                })

                // 4. 다시 로그인 성공 시 공통 처리
                await applyLoginResult(retryResponse.data)

                // 5. menus API 호출 및 콘솔 로그
                try {
                  const menusResponse = await api.auth().menus()

                  console.log('=== (중복 로그인) 로그인 후 Menus API 호출 성공 ===')
                  console.log('Menus 데이터:', menusResponse.data)

                  // Vue와 동일하게 localStorage에 저장
                  if (typeof window !== 'undefined' && menusResponse.data) {
                    try {
                      localStorage.setItem('agent-authority', JSON.stringify(menusResponse.data))
                      console.log('agent-authority가 localStorage에 저장되었습니다.')
                    } catch (e) {
                      console.error('localStorage 저장 실패:', e)
                    }
                  }
                } catch (menusError) {
                  console.error('=== (중복 로그인) 로그인 후 Menus API 호출 실패 ===')
                  console.error('에러:', menusError)
                  console.error('에러 응답:', menusError.response)
                  console.error('에러 상태:', menusError.response?.status)
                  console.error('에러 데이터:', menusError.response?.data)
                }

                const returnUrl = searchParams.get('returnUrl')
                const redirectURL = returnUrl && returnUrl !== '/' ? returnUrl : '/dashboard'

                router.replace(redirectURL)
              }

              // forceLogin 실패 (아이디/비밀번호 오류 등)
              else if (forceLoginCode === -1 || forceLoginCode === 'FAIL_TO_LOGIN') {
                const failMessage = getErrorMessage('login', 'FAIL_TO_LOGIN')

                showAlert({
                  title: failMessage.title || '로그인 실패',
                  message: failMessage.message || '아이디나 비밀번호가 틀렸습니다.',
                  process: failMessage.process || ''
                })
              }

              // 기타 forceLogin 실패
              else {
                showAlert({
                  title: '강제 로그인 실패',
                  message: '강제 로그인에 실패했습니다. 다시 시도해주세요.',
                  process: ''
                })
              }
            } catch (retryError) {
              // forceLogin 또는 재로그인 실패 시 에러 처리
              const retryResponseData = retryError?.response?.data || {}
              const retryErrorData = retryResponseData.error || retryResponseData
              const retryErrorCode = retryErrorData.code || retryResponseData.code || retryResponseData.errorCode

              let retryCode = retryErrorCode

              if (retryCode && typeof retryCode === 'string' && !isNaN(retryCode)) {
                retryCode = parseInt(retryCode, 10)
              }

              const retryErrorMessage = getErrorMessage('login', retryCode)

              showAlert({
                title: retryErrorMessage.title || '로그인 실패',
                message: retryErrorMessage.message || '강제 로그인에 실패했습니다.',
                process: retryErrorMessage.process || ''
              })
            }
          }
        }

        showAlert(alertData)

        return
      }

      // -----------------------------
      // 3. 그 외의 로그인 에러 처리
      // -----------------------------
      const alertData = {
        title: errorMessage.title,
        message: errorMessage.message,
        process: errorMessage.process || ''
      }

      showAlert(alertData)
    }

    // menus?
  }

  const handleChangeCheckBox = checked => {
    setSaveCheckId(prev => ({ ...prev, isSave: checked }))
  }

  /**
   * 인증 상태 변경 시 실행: 인증 만료/충돌 알림 처리
   * 
   * Redux의 authState 값에 따라:
   - 'expired': 인증 만료 알림 표시
   - 'conflict': 다른 곳에서 로그인됨 알림 표시
   */
  useEffect(() => {
    if (authState === 'expired') {
      const errorMessage = getErrorMessage('default', 4001) // 세션 만료 에러 코드

      showAlert({
        title: errorMessage.title,
        message: errorMessage.message,
        process: errorMessage.process || ''
      })
    } else if (authState === 'conflict') {
      showAlert({
        title: '로그인 실패',
        message: '다른 곳에서 로그인 되었습니다.',
        process: ''
      })
    }
  }, [authState, showAlert])

  return {
    control,
    setValue,
    handleSubmit,
    watchId,
    watchPassword,
    errors,
    saveCheckId,
    handleChangeCheckBox,
    onSubmit,
    alertOpen,
    alertMessage,
    closeAlert
  }
}
