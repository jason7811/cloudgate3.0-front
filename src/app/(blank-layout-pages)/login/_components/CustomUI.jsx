'use client'

// Next Imports
import Link from 'next/link'

// MUI Imports
import { styled } from '@mui/material/styles'
import { Card as MuiCard } from '@mui/material'

// ** 로그인 페이지 카드
const CustomCard = styled(MuiCard)(({ theme }) => ({
  [theme.breakpoints.up('sm')]: { width: '460px' }
}))

// ** 로그인 페이지 링크 (이메일/비밀번호 찾기)
const CustomLinkStyled = styled(Link)(({ theme }) => ({
  textDecoration: 'none',
  color: `${theme.palette.primary.main} !important`,
  whiteSpace: 'nowrap'
}))

export { CustomCard, CustomLinkStyled }
