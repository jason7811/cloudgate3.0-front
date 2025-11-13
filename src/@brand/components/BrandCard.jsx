'use client'

import { styled } from '@mui/material/styles'
import { Card as MuiCard } from '@mui/material'

export const BrandCard = styled(MuiCard)(({ theme }) => ({
  [theme.breakpoints.up('sm')]: { width: '960px' }
}))
