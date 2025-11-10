'use client'

// MUI
import { useTheme } from '@mui/material/styles'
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
} from '@app/(blank-layout-pages)/_components/shared'

export default function OtpStep2() {
  const theme = useTheme()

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
              alignItems: 'center',
              textAlign: 'center',
              gap: 6,
              width: '100%'
            }}
          >
            <Typography variant='h5'>2단계 OTP 인증</Typography>

            <Typography fontSize='13px' color='secondary' sx={{ px: 1 }}>
              <Typography
                fontSize='13px'
                component='span'
                sx={{
                  color: theme.palette.primary.main
                }}
              >
                Authy APP
              </Typography>
              을 실행시키고 QR코드를 스캔 후,
              <br />
              표시되는 인증번호를 입력해주세요.
            </Typography>
            {/* 입력 필드 묶음 */}
            <AuthFormFields>
              <CustomTextField fullWidth label='OTP 인증번호' placeholder='인증번호를 입력하세요.' />
            </AuthFormFields>
          </Box>

          {/* 폼 */}
          <AuthForm>
            {/* 버튼 묶음 */}
            <AuthButtonGroup>
              <Button fullWidth type='submit' variant='contained'>
                확인
              </Button>
            </AuthButtonGroup>
          </AuthForm>
        </AuthContainer>
      </AuthCardContent>
    </AuthCard>
  )
}
