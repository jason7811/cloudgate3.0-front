'use client'

// MUI
import { useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'

// Components
import CustomTextField from '@core/components/mui/TextField'

// Hooks
import { CustomCard } from './CustomUI'

export default function EmailStep1() {
  const theme = useTheme()

  return (
    <CustomCard>
      <CardContent
        sx={{
          p: 12,
          '&:last-child': { paddingBottom: theme => `${theme.spacing(12)} !important` }
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6
          }}
        >
          {/* 클라우드게이트 로고 */}
          <img src='/images/logos/cloudgate_logo.png' alt='cloudgate logo' width={364} height={30} />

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
            <Typography variant='h5'>2단계 이메일 인증</Typography>
          </Box>

          {/* 로그인 폼 */}
          <Box
            component='form'
            noValidate
            autoComplete='off'
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              width: '100%',
              maxWidth: 400
            }}
          >
            {/* 입력 필드 묶음 */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <CustomTextField fullWidth label='이메일' placeholder='이메일을 입력하세요.' />
            </Box>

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
              <Typography fontSize='13px' color='primary'>
                이메일 인증을 위한 이메일 수집·이용에 동의 하십니까?
                <br />미 동의 시 서비스 이용이 불가합니다.
              </Typography>
            </Box>

            {/* 버튼 묶음 */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Button fullWidth type='submit' variant='contained'>
                동의 후 인증하기
              </Button>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </CustomCard>
  )
}
