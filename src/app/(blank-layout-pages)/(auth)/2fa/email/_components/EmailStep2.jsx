'use client'

// MUI
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'

// Components
import CustomTextField from '@core/components/mui/TextField'
import {
  AuthCard,
  AuthCardContent,
  AuthForm,
  AuthFormFields,
  AuthButtonGroup,
  AuthHeader,
  AuthContainer
} from '@/app/(blank-layout-pages)/(auth)/_components/shared'

export default function EmailStep2() {
  return (
    <AuthCard>
      <AuthCardContent>
        <AuthContainer>
          {/* 로고 */}
          <AuthHeader />

          {/* Title */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              textAlign: 'left',
              gap: 2,
              width: '100%'
            }}
          >
            <Typography variant='h5' color='text.primary'>
              이메일로 인증 번호를 보냈습니다. <br /> 인증번호를 입력해주세요.
            </Typography>
          </Box>

          {/* 폼 */}
          <AuthForm>
            {/* 입력 필드 묶음 */}
            <AuthFormFields>
              <CustomTextField fullWidth label='인증번호' placeholder='이메일을 입력하세요.' />
            </AuthFormFields>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                textAlign: 'left',
                gap: 2,
                width: '100%'
              }}
            >
              <Typography variant='body2' color='primary.main'>
                남은 시간 00분 00초
              </Typography>
            </Box>

            {/* 버튼 묶음 */}
            <AuthButtonGroup>
              <Button fullWidth type='submit' variant='contained'>
                동의 후 인증하기
              </Button>
            </AuthButtonGroup>
          </AuthForm>
        </AuthContainer>
      </AuthCardContent>
    </AuthCard>
  )
}
