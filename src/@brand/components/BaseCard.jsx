'use client'

import { styled } from '@mui/material/styles'
import { Card as MuiCard } from '@mui/material'

import { MAX_CONTENT_WIDTH, MIN_CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

// ** 기본 카드 (공통 스타일, width 100% + maxWidth 960px → 뷰포트에 맞게 줄었다가 상한만 960px)
export const BaseCard = styled(MuiCard, {
  shouldForwardProp: prop => prop !== 'maxWidth' && prop !== 'minWidth'
})(({ theme, maxWidth = MAX_CONTENT_WIDTH, minWidth = MIN_CONTENT_WIDTH, sx }) => ({
  width: '100%',
  minWidth: minWidth, // flex 자식이 컨테이너보다 줄어들 수 있도록
  [theme.breakpoints.up('sm')]: { maxWidth: maxWidth },
  ...sx
}))
