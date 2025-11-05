'use client'

import { Controller } from 'react-hook-form'

// MUI
import { useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import { Divider } from '@mui/material'

// Components
import CustomTextField from '@core/components/mui/TextField'

// Hooks
import { CustomCard, CustomLinkStyled } from './CustomUI'

export default function FindAccountCard() {
  const theme = useTheme()

  return (
    <CustomCard>
      <CardContent
        sx={{
          p: 12,
          '&:last-child': { paddingBottom: theme => `${theme.spacing(12)} !important` },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '100%',
            gap: 6
          }}
        >
          {/* 클라우드게이트 로고 */}
          <img src='/images/logos/cloudgate_logo.png' alt='cloudgate logo' width={364} height={30} />

          {/* 아이디/비밀번호 찾기 폼 */}
          <Box
            component='form'
            noValidate
            autoComplete='off'
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              width: '100%',
              maxWidth: 400,
              flexGrow: 1, // 가운데 영역 확장
              justifyContent: 'center'
            }}
          >
            {/* 아이디 찾기 묶음 */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%', maxWidth: 400 }}>
              <CustomTextField fullWidth placeholder='이름을 입력하세요.' />
              <CustomTextField fullWidth type='email' placeholder='이메일을 입력하세요.' />
              <Button fullWidth type='submit' variant='contained'>
                아이디 찾기
              </Button>
            </Box>

            <Divider>or</Divider>

            {/* 비밀번호 찾기 묶음 */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <CustomTextField fullWidth placeholder='이름을 입력하세요.' />
              <CustomTextField fullWidth placeholder='아이디를 입력하세요.' />
              <CustomTextField fullWidth type='email' placeholder='이메일을 입력하세요.' />
              <Button fullWidth type='submit' variant='contained'>
                비밀번호 찾기
              </Button>
            </Box>

            {/* 회원가입 / 로그인 링크 */}
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
              <Typography component={CustomLinkStyled} href='/signup' colorType='secondary'>
                회원가입
              </Typography>
              <Typography color='text.disabled'>|</Typography>
              <Typography component={CustomLinkStyled} href='/login' colorType='primary'>
                로그인
              </Typography>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </CustomCard>
  )
}