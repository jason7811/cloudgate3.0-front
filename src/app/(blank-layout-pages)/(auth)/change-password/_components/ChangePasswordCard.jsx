'use client'

// MUI
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'

// Components
import {
  AuthCard,
  AuthCardContent,
  AuthForm,
  AuthFormFields,
  AuthButtonGroup,
  AuthHeader,
  AuthContainer,
  PasswordField
} from '@/app/(blank-layout-pages)/(auth)/_components/shared'

export default function ChangePasswordCard() {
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
            <Typography variant='h5'>비밀번호 변경 안내</Typography>
          </Box>

          {/* 비밀번호 입력 폼 */}
          <AuthForm>
            {/* 입력 필드 묶음 */}
            <AuthFormFields>
              <PasswordField label='Password' placeholder='새 비밀번호를 입력하세요.' />
              <PasswordField label='Password' placeholder='비밀번호를 확인하세요.' />
            </AuthFormFields>

            {/* 버튼 묶음 */}
            <AuthButtonGroup direction='row' justifyContent='flex-end' gap={4}>
              <Button
                type='button'
                variant='contained'
                color='secondary'
                sx={{
                  px: 4,
                  boxShadow: 'none',
                  bgcolor: 'secondary.lightOpacity',
                  color: 'secondary.main',
                  '&:hover': { bgcolor: 'secondary.mainOpacity' }
                }}
              >
                취소
              </Button>
              <Button type='submit' variant='contained' color='primary' href='/signup' sx={{ px: 4 }}>
                저장
              </Button>
            </AuthButtonGroup>
          </AuthForm>
        </AuthContainer>
      </AuthCardContent>
    </AuthCard>
  )
}
