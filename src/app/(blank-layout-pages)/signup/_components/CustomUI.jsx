'use client'

// Next Imports
import Link from 'next/link'

// MUI Imports
import { styled } from '@mui/material/styles'
import { Card as MuiCard } from '@mui/material'

// ** 로그인 페이지 카드
const SignupCustomCard = styled(MuiCard)(({ theme }) => ({
  [theme.breakpoints.up('sm')]: { width: '900px' }
}))

export { SignupCustomCard, CustomLinkStyled }
