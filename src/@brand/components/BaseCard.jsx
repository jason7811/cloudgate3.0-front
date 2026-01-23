'use client'

import { styled } from '@mui/material/styles'
import { Card as MuiCard } from '@mui/material'

import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

// ** 기본 카드 (공통 스타일, width = 960px)
export const BaseCard = styled(MuiCard)(({ theme, width = CONTENT_WIDTH, sx }) => ({
  [theme.breakpoints.up('sm')]: { width: width },
  ...sx
}))
