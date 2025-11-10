'use client'
import { useState } from 'react'
import { Controller } from 'react-hook-form'

// MUI
import { useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'

// Components
import CustomTextField from '@core/components/mui/TextField'
import { CheckboxTwc } from '@/components/Checkbox'
import HimartLogo from '@/components/Logo/HimartLogo'

// Hooks
import { CustomCard, CustomLinkStyled } from './CustomUI'
import CloudgateLogo from '@/components/Logo/CloudgateLogo'

export default function LoginCard() {
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const theme = useTheme()

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  return (
    <CustomCard>
      <CardContent sx={{ p: 12 }}>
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
          <CloudgateLogo height={30} />

          {/* 하이마트 로고 + 안내문 */}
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
            <HimartLogo height={24} />
            <Typography fontSize='13px' color='secondary'>
              본 서비스는 하이마트 계정으로만 로그인할 수 있습니다.
              <br />
              클라우드게이트에 접속하여 업무를 시작해 주세요.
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
              <CustomTextField fullWidth label='ID' placeholder='아이디를 입력하세요.' />
              <CustomTextField
                fullWidth
                type={isPasswordShown ? 'text' : 'password'}
                label='Password'
                placeholder='비밀번호를 입력하세요.'
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position='end'>
                        <IconButton edge='end' onClick={handleClickShowPassword} onMouseDown={e => e.preventDefault()}>
                          <i className={isPasswordShown ? 'tabler-eye' : 'tabler-eye-off'} />
                        </IconButton>
                      </InputAdornment>
                    )
                  }
                }}
              />
            </Box>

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
              <Typography component={CustomLinkStyled} href='/find-account'>
                이메일/비밀번호 찾기
              </Typography>
            </Box>

            {/* 버튼 묶음 */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Button fullWidth type='submit' variant='contained'>
                로그인
              </Button>
              <Button fullWidth type='button' variant='text' color='secondary' href='/signup'>
                회원가입
              </Button>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </CustomCard>
  )
}
