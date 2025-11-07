'use client'

import { Controller } from 'react-hook-form'

// MUI
import { useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'

// Components
import CustomTextField from '@core/components/mui/TextField'
import { CheckboxTwc } from '@/components/Checkbox'

// Hooks
import { CustomCard, CustomLinkStyled } from './CustomUI'

export default function EmailStep2() {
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
            <Typography variant='h5'>
              이메일로 인증 번호를 보냈습니다. <br /> 인증번호를 입력해주세요.
            </Typography>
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
              <CustomTextField fullWidth label='인증번호' placeholder='이메일을 입력하세요.' />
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
                남은 시간 00분 00초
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
