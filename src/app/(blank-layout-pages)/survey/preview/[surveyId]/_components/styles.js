'use client'

import { styled } from '@mui/material/styles'
import { Card as MuiCard } from '@mui/material'

export const SurveyPreviewCard = styled(MuiCard)(({ theme }) => ({
  padding: theme.spacing(6),
  marginBottom: '16px',
  [theme.breakpoints.up('sm')]: {
    width: '100%'
  }
}))
