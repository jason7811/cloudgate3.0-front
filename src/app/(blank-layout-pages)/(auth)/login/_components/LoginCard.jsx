'use client'

import { Suspense } from 'react'
import { Controller } from 'react-hook-form'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// MUI
import Box from '@mui/material/Box'
import CustomTextField from '@core/components/mui/TextField'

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

export default function LoginCard() {
  const {
    control,
    setValue,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: DEFAULT_VALUES, // 초기 폼 값 (id: '', password: '')
    mode: 'onBlur', // onBlur 시점에 유효성 검사 실행
    resolver: yupResolver(loginSchema) // yup 스키마를 통한 유효성 검사
  })

  const onSubmit = () => {}

  return (
    <Suspense fallback={<Box className='content-center'>Loading...</Box>}>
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
                      value={watch('id')}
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
                      value={watch('password')}
                      onChange={e => setValue('password', e.target.value)}
                    />
                  )}
                />
              </AuthFormFields>
            </AuthForm>
          </AuthContainer>
        </AuthCardContent>
      </AuthCard>
    </Suspense>
  )
}
