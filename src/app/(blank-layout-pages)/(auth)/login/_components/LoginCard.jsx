'use client'

/*
  LoginCard.jsx
  - 로그인 폼 컴포넌트
  - 담당: 아이디/비밀번호 입력, 아이디 저장, 로그인 호출 및 중복 로그인(강제 로그인) 처리
*/

/* React / 라이브러리 */
import { Suspense, useState, useEffect, useCallback } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import Link from 'next/link'

/* Next.js / hooks */
import { useRouter, useSearchParams } from 'next/navigation'
import { useDispatch } from 'react-redux'
import { useAuth } from '@/hooks/useAuth'

/* API */
import api from '@/api'

/* Store */
import { setAgentAuthority, setUserDetails } from '@/store/workplaceSlice'

/* MUI */
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import CustomTextField from '@core/components/mui/TextField'

/* Components */
import { CheckboxTwc } from '@/components/forms/Checkbox'
import { AlertTwc } from '@/components/dialog/AlertTwc'
import { useAlert } from '@/components/dialog/AlertTwc/useAlert'

/* Local shared UI */
import {
  AuthCard,
  AuthCardContent,
  AuthForm,
  AuthFormFields,
  AuthButtonGroup,
  PasswordField,
  AuthHeader,
  AuthContainer
} from '@/app/(blank-layout-pages)/(auth)/_components/shared'

/* Utils / validation / storage */
import { writeSavedId, readSavedId } from '@/utils/storage/authStorage'
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'
import { getErrorMessage } from '@/utils/errors/error-code'
import secureLocalStorage from 'react-secure-storage'

/**
 * Constants
 */
const DEFAULT_VALUES = { id: '', password: '' }
const DEFAULT_SAVE_ID = { isSave: false, id: '' }
const loginSchema = VALIDATION_SCHEMAS.login

export default function LoginCard() {
  /* ------------------------- */
  /* Hooks / Router / Auth */
  /* ------------------------- */
  const router = useRouter()
  const searchParams = useSearchParams()
  const dispatch = useDispatch()
  const { applyLoginResult } = useAuth()
  const { alertOpen, alertMessage, showAlert, closeAlert } = useAlert()

  /* ------------------------- */
  /* Local component state */
  /* ------------------------- */
  // 마운트 플래그: 클라이언트 전용 로직(로컬스토리지)로 인한 hydration mismatch 방지
  const [mounted, setMounted] = useState(false)
  // 아이디 저장 체크 상태
  const [saveCheckId, setSaveCheckId] = useState(DEFAULT_SAVE_ID)
  // 중복 로그인 강제 처리 중 상태 (Alert의 확인 버튼 비활성화에 사용)
  const [forceLoginProcessing, setForceLoginProcessing] = useState(false)

  const {
    control,
    setValue,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues: DEFAULT_VALUES,
    mode: 'onBlur',
    resolver: yupResolver(loginSchema)
  })

  useEffect(() => {
    // 클라이언트에서만 실행: 저장된 아이디를 읽어 폼에 반영
    setMounted(true)

    const savedIdData = readSavedId()
    if (savedIdData && savedIdData.isSave) {
      setSaveCheckId(savedIdData)
      setValue('id', savedIdData.id)
    }
  }, [setValue])

  /**
   * Checkbox 변경 핸들러
   * @param {boolean} checked - 체크 여부
   */
  const handleChangeCheckBox = checked => {
    setSaveCheckId(prev => ({ ...prev, isSave: checked }))
  }

  /**
   * 폼 제출 핸들러
   * - 아이디 저장 처리
   * - 로그인 호출 및 후속 작업
   */
  const onSubmit = async data => {
    // 아이디 저장 처리 (현재 구현: 제출 시 즉시 저장)
    if (!saveCheckId?.isSave) {
      writeSavedId({ isSave: false, id: '' })
    } else {
      writeSavedId({ isSave: true, id: data?.id || '' })
    }

    try {
      // 1) 먼저 일반 로그인 시도
      const loginResponse = await api.auth().login({
        loginId: data.id,
        password: data.password,
        isAdminLogin: false
      })

      // 2) 로그인 성공 시 공통 처리 (토큰 저장, Redux, getAccount 등)
      await applyLoginResult(loginResponse.data)

      // 3) menus 호출 후 Redux에 저장 → 대시보드 진입 시 왼쪽 메뉴(지점 등)가 바로 참조 가능
      try {
        const menusRes = await api.auth().menus()
        const body = menusRes?.data ?? menusRes
        const raw = body?.data ?? body
        if (raw) {
          // API가 brandInfos 대신 brands 등 다른 키로 줄 수 있음 → 항상 brandInfos 보장
          const brandInfos = Array.isArray(raw.brandInfos)
            ? raw.brandInfos
            : Array.isArray(raw.brands)
              ? raw.brands
              : []
          dispatch(
            setAgentAuthority({
              ...raw,
              brandInfos
            })
          )
          dispatch(
            setUserDetails({
              workPlaceId: raw.workPlaceId ?? raw.workplaceId ?? raw.workplace?.id ?? '',
              loginId: raw.loginId ?? '',
              name: raw.name ?? '',
              email: raw.email ?? '',
              accountsType: raw.accountsType ?? '',
              accountId: raw.accountId ?? null
            })
          )
        }
      } catch (_) {}

      // 4) 리다이렉트
      const returnUrl = searchParams.get('returnUrl')
      const redirectURL = returnUrl && returnUrl !== '/' ? returnUrl : '/dashboard'

      router.replace(redirectURL)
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
          onConfirm: () => handleForceLogin({ loginId: data.id, password: data.password, tokenKey })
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

  const handleForceLogin = useCallback(
    async ({ loginId, password, tokenKey }) => {
      // 중복 로그인(강제 로그인) 처리: 네트워크 요청이 길어질 수 있으므로
      // Alert의 확인 버튼을 비활성화하여 중복 클릭을 방지
      setForceLoginProcessing(true)
      try {
        let forceLoginResponse

        if (tokenKey) {
          forceLoginResponse = await api.auth().forceLogin({
            loginId,
            password,
            isAdminLogin: false,
            tokenKey
          })
        } else {
          forceLoginResponse = await api.auth().forceLogin({ loginId })
        }

        const forceLoginData = forceLoginResponse?.data || {}
        const forceLoginCode = forceLoginData.code || forceLoginData.error?.code

        if (forceLoginCode === 0 || forceLoginCode === 2000 || !forceLoginCode) {
          const retryResponse = await api.auth().login({
            loginId,
            password,
            isAdminLogin: false
          })

          await applyLoginResult(retryResponse.data)

          // menus 호출 후 Redux에 저장 → 대시보드 진입 시 지점 리스트가 바로 표시됨 (일반 로그인과 동일)
          try {
            const menusRes = await api.auth().menus()
            const body = menusRes?.data ?? menusRes
            const raw = body?.data ?? body
            if (raw) {
              const brandInfos = Array.isArray(raw.brandInfos)
                ? raw.brandInfos
                : Array.isArray(raw.brands)
                  ? raw.brands
                  : []
              dispatch(
                setAgentAuthority({
                  ...raw,
                  brandInfos
                })
              )
            }
          } catch (_) {}

          const returnUrl = searchParams.get('returnUrl')
          const redirectURL = returnUrl && returnUrl !== '/' ? returnUrl : '/dashboard'

          router.replace(redirectURL)
        } else if (forceLoginCode === -1 || forceLoginCode === 'FAIL_TO_LOGIN') {
          const failMessage = getErrorMessage('login', 'FAIL_TO_LOGIN')

          showAlert({
            title: failMessage.title || '로그인 실패',
            message: failMessage.message || '아이디나 비밀번호가 틀렸습니다.',
            process: failMessage.process || ''
          })
        } else {
          showAlert({
            title: '강제 로그인 실패',
            message: '강제 로그인에 실패했습니다. 다시 시도해주세요.',
            process: ''
          })
        }
      } catch (retryError) {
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
      } finally {
        setForceLoginProcessing(false)
      }
    },
    [applyLoginResult, router, searchParams, showAlert]
  )

  return (
    <Suspense fallback={<Box className='content-center'>Loading...</Box>}>
      {mounted ? (
        <>
          <AuthCard>
            <AuthCardContent>
              <AuthContainer>
                {/* 로고 + 하이마트 안내 */}
                <AuthHeader
                  showHimartLogo
                  himartSubtitle={
                    <>
                      본 서비스는 하이마트 계정으로만 로그인할 수 있습니다.
                      <br />
                      클라우드게이트에 접속하여 업무를 시작해 주세요.
                    </>
                  }
                />
                {/* 로그인 폼 */}
                <AuthForm onSubmit={handleSubmit(onSubmit)}>
                  <AuthFormFields>
                    <Controller
                      name='id'
                      control={control}
                      render={({ field }) => (
                        <CustomTextField
                          {...field}
                          fullWidth
                          label='ID'
                          placeholder='아이디를 입력하세요.'
                          error={!!errors.id}
                          helperText={errors.id ? errors.id.message : ''}
                        />
                      )}
                    />
                    <Controller
                      name='password'
                      control={control}
                      render={({ field }) => (
                        <PasswordField
                          {...field}
                          label='Password'
                          placeholder='비밀번호를 입력하세요.'
                          error={!!errors.password}
                          helperText={errors.password ? errors.password.message : ''}
                        />
                      )}
                    />
                  </AuthFormFields>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <CheckboxTwc
                      listData={{
                        id: 'saveId',
                        label: '',
                        data: [{ key: 'saveId', name: '아이디 저장' }]
                      }}
                      value={saveCheckId.isSave ? 'saveId' : ''}
                      setKey='key'
                      callbackData={data => handleChangeCheckBox(!!data.saveId)}
                    />
                    <Link href='/find-account'>
                      <Typography
                        variant='body1'
                        color='primary.main'
                        sx={{ whiteSpace: 'nowrap', '&:hover': { textDecoration: 'underline' } }}
                      >
                        이메일/비밀번호 찾기
                      </Typography>
                    </Link>
                  </Box>
                  <AuthButtonGroup>
                    <Button fullWidth type='submit' variant='contained'>
                      로그인
                    </Button>
                    {/* <Button fullWidth type='button' variant='text' color='text.primary' component={Link} href='/signup'>
                      회원가입
                    </Button> */}
                  </AuthButtonGroup>
                </AuthForm>
              </AuthContainer>
            </AuthCardContent>
          </AuthCard>
          <AlertTwc
            title={alertMessage.title}
            message={alertMessage.message}
            isOpen={alertOpen}
            useCancel={alertMessage.process === 'duplicateLogin'}
            setButton={{
              name: alertMessage.process === 'duplicateLogin' ? '확인' : '확인',
              color: 'primary'
            }}
            confirmDisabled={forceLoginProcessing}
            callbackAlertEvent={buttonName => {
              if (buttonName === 'ok' && alertMessage.onConfirm) {
                // 중복 로그인 처리: onConfirm 콜백 실행
                alertMessage.onConfirm()
              }

              closeAlert()
            }}
          />
        </>
      ) : (
        <Box className='content-center'>Loading...</Box>
      )}
    </Suspense>
  )
}
