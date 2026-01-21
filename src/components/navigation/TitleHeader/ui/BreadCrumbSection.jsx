'use client'

import { Typography } from '@mui/material'
import Grid from '@mui/material/Grid2'

import Chip from '@core/components/mui/Chip'

/**
 * BreadCrumbSection 컴포넌트
 * 화면 상단 오른쪽에 표시되는 경로 breadcrumb과 이용가이드 영역
 */
const BreadCrumbSection = ({ pathLabels = [], showGuideChip = true, guideChipLabel = '이용가이드' }) => {
  return (
    <Grid container spacing={2} alignItems='center' justifyContent='flex-end'>
      {pathLabels.length > 0 && (
        <Grid size='auto' container spacing={1} alignItems='center'>
          {pathLabels.map((label, index) => (
            <Grid key={index} size='auto' container spacing={1} alignItems='center'>
              <Typography
                variant='body2'
                color={index === pathLabels.length - 1 ? 'primary.main' : 'text.secondary'}
                sx={{ fontWeight: index === pathLabels.length - 1 ? 600 : 400 }}
              >
                {label}
              </Typography>
              {index < pathLabels.length - 1 && (
                <Typography variant='body2' color='text.secondary'>
                  /
                </Typography>
              )}
            </Grid>
          ))}
        </Grid>
      )}
      {showGuideChip && (
        <Grid size='auto'>
          <Chip label={guideChipLabel} variant='outlined' />
        </Grid>
      )}
    </Grid>
  )
}

export default BreadCrumbSection
