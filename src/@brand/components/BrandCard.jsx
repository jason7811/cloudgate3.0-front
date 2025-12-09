'use client'

import { styled } from '@mui/material/styles'
import { Card as MuiCard } from '@mui/material'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

export const BrandCard = styled(MuiCard)(({ theme }) => ({
  [theme.breakpoints.up('sm')]: { width: CONTENT_WIDTH }
}))
