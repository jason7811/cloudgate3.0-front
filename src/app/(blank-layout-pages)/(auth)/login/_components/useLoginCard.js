'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useSelector } from 'react-redux'
import { useRouter, useSearchParams } from 'next/navigation'
import { useDispatch } from 'react-redux'

import { yupResolver } from '@hookform/resolvers/yup'

import api from '@/api'
import { useAuth } from '@/app/_provider/container/useAuth'
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'
import { writeSavedId } from '@/utils/storage/authStorage'
import { getErrorMessage } from '@/utils/errors/error-code'
import { useAlert } from '@/components/AlertTwc/useAlert'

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
  const { login, setUser } = useAuth() // AuthContext에서 login 함수와 setUser 가져오기
  const router = useRouter() // 라우터 객체
  const searchParams = useSearchParams() // URL 쿼리 파라미터
  const dispatch = useDispatch() // Redux dispatch 함수
  const { alertOpen, alertMessage, showAlert, closeAlert } = useAlert() // 알림 표시 함수

  const { applyLoginResult } = useAuth()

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
    // 아이디 저장
    writeSavedId(saveCheckId.isSave ? { isSave: true, id } : DEFAULT_SAVE_ID)

    try {
      // 1) 먼저 일반 로그인 시도
      const loginResponse = await api.auth().login({
        loginId: id,
        password,
        isAdminLogin: false
      })

      // 2) 로그인 성공 시 공통 처리 (토큰 저장, Redux, setUser 등)
      applyLoginResult(loginResponse.data)

      // 3) 리다이렉트 URL 처리 (Vue의 this.$router.push와 동일 역할)
      const returnUrl = searchParams.get('returnUrl')
      const redirectURL = returnUrl && returnUrl !== '/' ? returnUrl : '/dashboard'

      router.replace(redirectURL)
    } catch (loginError) {
      const responseData = loginError?.response?.data || {}
      const errorData = responseData.error || responseData

      const errorCode = errorData.code || responseData.code || responseData.errorCode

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
      console.log('🔍 [useLoginCard] 에러 메시지:', errorMessage)
      console.log('🔍 [useLoginCard] errorMessage.title:', errorMessage?.title)
      console.log('🔍 [useLoginCard] errorMessage.message:', errorMessage?.message)

      // -----------------------------
      // 2. 중복 로그인 처리 (에러 코드: 6006)
      // -----------------------------
      if (code === 6006) {
        const alertData = {
          title: errorMessage.title,
          message: errorMessage.message,
          process: errorMessage.process,
          useCancel: true,
          onConfirm: async () => {
            try {
              // 기존 세션 강제 종료
              await api.auth().forceLogin({ loginId: id })

              // 강제 로그아웃 후 다시 로그인
              const retryResponse = await api.auth().login({
                loginId: id,
                password,
                isAdminLogin: false
              })

              // 다시 로그인 성공 시 공통 처리
              applyLoginResult(retryResponse.data)

              const returnUrl = searchParams.get('returnUrl')
              const redirectURL = returnUrl && returnUrl !== '/' ? returnUrl : '/dashboard'

              router.replace(redirectURL)
            } catch (retryError) {
              // 재로그인 실패 시 에러 처리
              const retryResponseData = retryError?.response?.data || {}
              const retryErrorData = retryResponseData.error || retryResponseData
              const retryErrorCode = retryErrorData.code || retryResponseData.code || retryResponseData.errorCode
              let retryCode = retryErrorCode
              if (typeof retryCode === 'string' && !isNaN(retryCode)) {
                retryCode = parseInt(retryCode, 10)
              }
              const retryErrorMessage = getErrorMessage('login', retryCode)
              showAlert({
                title: retryErrorMessage.title,
                message: retryErrorMessage.message,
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
