'use client'

import { useState } from 'react'
import { Link } from '@mui/material'

// MUI
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid2'
import { Box } from '@mui/material'

// Components
import { SignupCustomCard } from '../../_components/CustomUI'
import { CheckboxTwc } from '@/components/Checkbox'

export default function SignupStep2Card({ onSkip, onNext }) {
  const [selectedFeatures, setSelectedFeatures] = useState('')

  // 관심기능 데이터
  const featuresList = [
    { key: 'webchat', name: '웹챗/챗봇서비스' },
    { key: 'call', name: '콜 상담 서비스' },
    { key: 'ticket', name: '티켓(상담이력 관리) 기능' },
    { key: 'analysis', name: '분석 기능' },
    { key: 'statistics', name: '통계 기능' },
    { key: 'report', name: '데이터 리포트' }
  ]

  const handleFeatureChange = data => {
    setSelectedFeatures(data.interestedFeatures || '')
  }

  return (
    <SignupCustomCard>
      <CardContent
        sx={{
          p: 12,
          '&:last-child': { paddingBottom: theme => `${theme.spacing(12)} !important` }
        }}
      >
        {/* Header */}
        <Grid container direction='column' alignItems='center' justifyContent='center' sx={{ pb: 6 }}>
          <Typography variant='h4' sx={{ p: 2 }}>
            클라우드게이트 관심기능
          </Typography>
          <Typography fontSize='13px' color='secondary' textAlign='center'>
            클라우드게이트의 기능 중 관심 있는 기능을 모두 선택해주세요 (선택사항 / 복수 선택 가능)
          </Typography>
        </Grid>

        {/* Form */}
        <Grid
          container
          spacing={5}
          component='form'
          noValidate
          autoComplete='off'
          sx={{ px: 4, maxWidth: 900, mx: 'auto' }}
        >
          {/* 체크박스 그룹 */}
          <Grid container sx={{ flexGrow: 2, width: '100%' }}>
            <Box sx={{ width: '100%', ml: 2 }}>
              <CheckboxTwc
                listData={{
                  id: 'interestedFeatures',
                  data: featuresList
                }}
                value={selectedFeatures}
                setKey='key'
                callbackData={handleFeatureChange}
              />
            </Box>
          </Grid>

          {/* 버튼 그룹 */}
          <Grid container justifyContent='space-between' alignItems='center' sx={{ width: '100%' }}>
            <Link color='secondary' underline='hover' style={{ cursor: 'pointer' }}>
              건너뛰기
            </Link>
            <Button
              type='button'
              variant='contained'
              color='primary'
              onClick={onNext}
              sx={{
                px: 5,
                display: 'flex',
                alignItems: 'center',
                gap: 1.2
              }}
            >
              <i className='tabler-chevron-right' style={{ fontSize: 18 }} /> 클라우드게이트 이동
            </Button>
          </Grid>
        </Grid>
      </CardContent>
    </SignupCustomCard>
  )
}
