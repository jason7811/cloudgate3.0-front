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

export default function OtpStep1() {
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
              alignItems: 'center',
              textAlign: 'center',
              gap: 6,
              width: '100%'
            }}
          >
            <Typography variant='h5'>2단계 OTP 인증</Typography>
            <Box
              width={200}
              height={200}
              sx={{
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {/* QR 이미지 자리 */}
              <img
                src='/images/symbol/cloudgate-symbol.png'
                alt='cloudgate symbol'
                width={43}
                height={42}
                style={{ marginBottom: 20 }}
              />
              <Typography fontSize='13px' color='text.primary'>
                잠시만 기다려주세요.
              </Typography>
            </Box>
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
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
              <CustomTextField fullWidth label='OTP 인증번호' placeholder='인증번호를 입력하세요.' />
            </Box>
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
            {/* 버튼 묶음 */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Button fullWidth type='submit' variant='contained'>
                확인
              </Button>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </CustomCard>
  )
}
