'use client'

import { Suspense } from 'react'

import Link from 'next/link'

import { Controller } from 'react-hook-form'
import { useForm } from 'react-hook-form'

import { yupResolver } from '@hookform/resolvers/yup'

// MUI
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'

// Components
import CustomTextField from '@core/components/mui/TextField'
import { CheckboxTwc } from '@/components/forms/Checkbox'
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

// import useLoginCard from './useLoginCard'
import { AlertTwc } from '@/components/dialog/AlertTwc'
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'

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

function LoginCardContent() {
  // const {
  //   control,
  //   setValue,
  //   handleSubmit,
  //   watchId,
  //   watchPassword,
  //   errors,
  //   onSubmit,
  //   alertOpen,
  //   alertMessage,
  //   closeAlert,
  //   saveCheckId,
  //   handleChangeCheckBox
  // } = useLoginCard()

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

  const onSubmit = async ({ id, password }) => {
    console.log('로그인 시도:', { id, password })
    console.log('아이디 저장 여부:', saveCheckId)
  }

  return (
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
              {/* 입력 필드 묶음 */}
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
                      value={watchId}
                      onChange={e => setValue('id', e.target.value)}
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
                      value={watchPassword}
                      onChange={e => setValue('password', e.target.value)}
                    />
                  )}
                />
              </AuthFormFields>

              {/* 저장/찾기 */}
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

              {/* 버튼 묶음 */}
              <AuthButtonGroup>
                <Button fullWidth type='submit' variant='contained'>
                  로그인
                </Button>
                <Button fullWidth type='button' variant='text' color='text.primary' component={Link} href='/signup'>
                  회원가입
                </Button>
              </AuthButtonGroup>
            </AuthForm>
          </AuthContainer>
        </AuthCardContent>
      </AuthCard>
      {/* 에러 알림 다이얼로그 */}
      {alertOpen && alertMessage.title && (
        <AlertTwc
          title={alertMessage.title}
          message={alertMessage.message}
          isOpen={alertOpen}
          useCancel={alertMessage.process === 'duplicateLogin'}
          setButton={{
            name: alertMessage.process === 'duplicateLogin' ? '확인' : '확인',
            color: 'primary'
          }}
          callbackAlertEvent={buttonName => {
            if (buttonName === 'ok' && alertMessage.onConfirm) {
              // 중복 로그인 처리: onConfirm 콜백 실행
              alertMessage.onConfirm()
            }

            closeAlert()
          }}
        />
      )}
    </>
  )
}

export default function LoginCard() {
  return (
    <Suspense fallback={<Box className='content-center'>Loading...</Box>}>
      <LoginCardContent />
    </Suspense>
  )
}
