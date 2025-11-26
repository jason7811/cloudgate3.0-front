'use client'

// MUI
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'

// Components
import {
  AuthCard,
  AuthCardContent,
  AuthHeader,
  AuthContainer
} from '@/app/(blank-layout-pages)/(auth)/_components/shared'

export default function EmailTimeOut() {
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
              gap: 1,
              width: '100%'
            }}
          >
            <img src='/images/2x.png' alt='crying face' width={68} height={68} />
            <Typography variant='h5' color='text.primary'>
              인증시간이 초과되었습니다.
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              인증하기 버튼을 다시 눌러주세요
            </Typography>
          </Box>

          <Button fullWidth type='submit' variant='contained'>
            인증하기
          </Button>
        </AuthContainer>
      </AuthCardContent>
    </AuthCard>
  )
}
