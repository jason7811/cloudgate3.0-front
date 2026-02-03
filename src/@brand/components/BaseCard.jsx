'use client'

import { styled } from '@mui/material/styles'
import { Card as MuiCard } from '@mui/material'

import { MAX_CONTENT_WIDTH, MIN_CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

// ** 기본 카드
// - fullWidth 없음: width 100% + maxWidth/minWidth 적용 (960px 상한 등)
// - fullWidth: min/max 제한 없이 width 100%만 (컨테이너 full)
export const BaseCard = styled(MuiCard, {
  shouldForwardProp: prop => prop !== 'maxWidth' && prop !== 'minWidth' && prop !== 'fullWidth'
})(({ theme, maxWidth = MAX_CONTENT_WIDTH, minWidth = MIN_CONTENT_WIDTH, fullWidth = false, sx }) => {
  if (fullWidth) {
    return {
      width: '100%',
      minWidth: 0,
      maxWidth: 'none',
      ...sx
    }
  }
  return {
    width: '100%',
    minWidth: minWidth,
    [theme.breakpoints.up('sm')]: { maxWidth: maxWidth },
    ...sx
  }
})
