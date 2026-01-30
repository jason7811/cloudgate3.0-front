'use client'

import { useRouter } from 'next/navigation'

import { Typography, IconButton } from '@mui/material'
import Grid from '@mui/material/Grid2'

import InfoTooltip from '@components/display/InfoTooltip/InfoTooltip'

/**
 * TitleSection 컴포넌트
 * 화면 상단 왼쪽에 표시되는 제목 영역 (뒤로가기 버튼, 제목, 툴팁, 부제목)
 */
const TitleSection = ({ title, subtitle, tooltipContent, onBackClick, showBackButton = true }) => {
  const router = useRouter()

  const handleBackClick = () => {
    if (onBackClick) {
      onBackClick()
    } else {
      router.back()
    }
  }

  return (
    <Grid container spacing={2} alignItems='center'>
      {showBackButton && (
        <IconButton
          onClick={handleBackClick}
          sx={{
            padding: 0,
            minWidth: 'auto',
            width: 'auto',
            height: 'auto',
            '&:hover': {
              backgroundColor: 'transparent'
            }
          }}
        >
          <i
            className='tabler-chevron-left text-[20px] text-[var(--mui-palette-text-primary)]'
            style={{ cursor: 'pointer' }}
          />
        </IconButton>
      )}
      <Grid size='auto'>
        <Typography variant='h5'>{title}</Typography>
      </Grid>
      {tooltipContent && (
        <Grid size='auto' sx={{ display: 'flex', alignItems: 'center' }}>
          <InfoTooltip content={tooltipContent} />
        </Grid>
      )}
      {subtitle && (
        <>
          <Grid size='auto'>
            <Typography variant='body2' color='text.secondary'>
              |
            </Typography>
          </Grid>
          <Grid size='auto'>
            <Typography variant='body2' color='text.secondary'>
              {subtitle}
            </Typography>
          </Grid>
        </>
      )}
    </Grid>
  )
}

export default TitleSection
