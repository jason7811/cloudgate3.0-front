'use client'

// MUI Imports
import { styled } from '@mui/material/styles'
import { Card as MuiCard } from '@mui/material'

// ** 인증 페이지 카드 (기본: 460px)
export const AuthCard = styled(MuiCard)(({ theme }) => ({
  [theme.breakpoints.up('sm')]: { width: '460px' }
}))

// ** 회원가입 페이지 카드 (900px)
export const SignupAuthCard = styled(MuiCard)(({ theme }) => ({
  [theme.breakpoints.up('sm')]: { width: '900px' }
}))
