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

// ** 로그인 페이지 링크 (이메일/비밀번호 찾기)
export const CustomLinkStyled = styled(Link, {
  shouldForwardProp: prop => prop !== 'colorType'
})(({ theme, colorType = 'primary' }) => ({
  textDecoration: 'none',
  color:
    colorType === 'secondary'
      ? `${theme.palette.secondary.main} !important`
      : colorType === 'default'
        ? `${theme.palette.text.primary} !important`
        : `${theme.palette.primary.main} !important`,
  '&:hover': {
    textDecoration: 'underline'
  }
}))

export { SignupCustomCard, CustomLinkStyled }
