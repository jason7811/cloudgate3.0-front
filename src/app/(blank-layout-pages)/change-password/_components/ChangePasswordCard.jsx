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

// Hooks
import { CustomCard } from './CustomUI'

export default function ChangePasswordCard() {
  const [isNewPasswordShown, setIsNewPasswordShown] = useState(false)
  const [isNewPasswordCheckShown, setIsNewPasswordCheckShown] = useState(false)

  const handleClickShowNewPassword = () => setIsNewPasswordShown(show => !show)
  const handleClickShowNewPasswordCheck = () => setIsNewPasswordCheckShown(show => !show)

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
            <Typography variant='h5'>비밀번호 변경 안내</Typography>
          </Box>

          {/* 비밀번호 입력 폼 */}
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
              <CustomTextField
                fullWidth
                type={isNewPasswordShown ? 'text' : 'password'}
                label='Password'
                placeholder='새 비밀번호를 입력하세요.'
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position='end'>
                        <IconButton
                          edge='end'
                          onClick={handleClickShowNewPassword}
                          onMouseDown={e => e.preventDefault()}
                        >
                          <i className={isNewPasswordShown ? 'tabler-eye' : 'tabler-eye-off'} />
                        </IconButton>
                      </InputAdornment>
                    )
                  }
                }}
              />
              <CustomTextField
                fullWidth
                type={isNewPasswordCheckShown ? 'text' : 'password'}
                label='Password'
                placeholder='비밀번호를 확인하세요.'
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position='end'>
                        <IconButton
                          edge='end'
                          onClick={handleClickShowNewPasswordCheck}
                          onMouseDown={e => e.preventDefault()}
                        >
                          <i className={isNewPasswordCheckShown ? 'tabler-eye' : 'tabler-eye-off'} />
                        </IconButton>
                      </InputAdornment>
                    )
                  }
                }}
              />
            </Box>

            {/* 버튼 묶음 */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
              <Button
                type='button'
                variant='contained'
                color='secondary' // 베이스 키만
                sx={{
                  px: 4,
                  boxShadow: 'none',
                  bgcolor: 'secondary.lightOpacity',
                  color: 'secondary.main', // 대비 색 지정
                  '&:hover': { bgcolor: 'secondary.mainOpacity' } // 호버도 토큰 사용
                }}
              >
                취소
              </Button>
              <Button type='submit' variant='contained' color='primary' href='/signup' sx={{ px: 4 }}>
                저장
              </Button>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </CustomCard>
  )
}
