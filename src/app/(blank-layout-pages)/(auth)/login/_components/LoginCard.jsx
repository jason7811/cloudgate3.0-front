'use client'

import Link from 'next/link'

// MUI
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'

// Components
import CustomTextField from '@core/components/mui/TextField'
import { CheckboxTwc } from '@/components/Checkbox'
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

export default function LoginCard() {
  return (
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
          <AuthForm>
            {/* 입력 필드 묶음 */}
            <AuthFormFields>
              <CustomTextField fullWidth label='ID' placeholder='아이디를 입력하세요.' />
              <PasswordField label='Password' placeholder='비밀번호를 입력하세요.' />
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
                  id: 'saveEmail',
                  label: '',
                  data: [{ key: 'saveEmail', name: '아이디 저장' }]
                }}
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
  )
}
