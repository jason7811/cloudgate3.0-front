'use client'

// MUI
import { useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'

// Components
import CloudgateLogo from '@/components/Logo/CloudgateLogo'

// Hooks
import { CustomCard } from './CustomUI'

export default function EmailTimeOut() {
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
          <CloudgateLogo height={30} />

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
            <img src='/images/2x.png' alt='crying face' width={68} height={68} />
            <Typography variant='h5'>인증시간이 초과되었습니다.</Typography>
            <Typography fontSize='13px' color='primary'>
              인증하기 버튼을 다시 눌러주세요
            </Typography>
          </Box>

          <Button fullWidth type='submit' variant='contained'>
            인증하기
          </Button>
        </Box>
      </CardContent>
    </CustomCard>
  )
}
