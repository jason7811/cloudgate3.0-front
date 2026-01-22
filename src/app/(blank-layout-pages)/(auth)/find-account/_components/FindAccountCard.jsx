'use client'

// MUI
import Link from 'next/link'

import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import { Divider } from '@mui/material'

// Components
import CustomTextField from '@core/components/mui/TextField'
import {
  AuthCard,
  AuthLink,
  AuthCardContent,
  AuthForm,
  AuthFormFields,
  AuthHeader,
  AuthContainer
} from '@/app/(blank-layout-pages)/(auth)/_components/shared'

export default function FindAccountCard() {
  return (
    <AuthCard>
      <AuthCardContent>
        <AuthContainer
          sx={{
            justifyContent: 'space-between',
            height: '100%'
          }}
        >
          {/* 로고 */}
          <AuthHeader />

          {/* 아이디/비밀번호 찾기 폼 */}
          <AuthForm
            sx={{
              flexGrow: 1,
              justifyContent: 'center'
            }}
          >
            {/* 아이디 찾기 묶음 */}
            <AuthFormFields sx={{ maxWidth: 400 }}>
              <CustomTextField fullWidth placeholder='이름을 입력하세요.' />
              <CustomTextField fullWidth type='email' placeholder='이메일을 입력하세요.' />
              <Button fullWidth type='submit' variant='contained'>
                아이디 찾기
              </Button>
            </AuthFormFields>

            <Divider>or</Divider>

            {/* 비밀번호 찾기 묶음 */}
            <AuthFormFields>
              <CustomTextField fullWidth placeholder='이름을 입력하세요.' />
              <CustomTextField fullWidth placeholder='아이디를 입력하세요.' />
              <CustomTextField fullWidth type='email' placeholder='이메일을 입력하세요.' />
              <Button fullWidth type='submit' variant='contained'>
                비밀번호 찾기
              </Button>
            </AuthFormFields>

            {/* 회원가입 / 로그인 링크 */}
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
              <Link href='/signup' underline='hover'>
                <Typography color='text.primary'>회원가입</Typography>
              </Link>
              <Typography color='text.primary'>|</Typography>
              <Link href='/login' underline='hover'>
                <Typography color='primary.main'>로그인</Typography>
              </Link>
            </Box>
          </AuthForm>
        </AuthContainer>
      </AuthCardContent>
    </AuthCard>
  )
}
