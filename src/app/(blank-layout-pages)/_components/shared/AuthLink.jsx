'use client'

// Next Imports
import Link from 'next/link'

// MUI Imports
import { styled } from '@mui/material/styles'

// ** 인증 페이지 링크 스타일
export const AuthLink = styled(Link, {
  shouldForwardProp: prop => prop !== 'colorType'
})(({ theme, colorType = 'primary' }) => ({
  textDecoration: 'none',
  color:
    colorType === 'secondary'
      ? `${theme.palette.secondary.main} !important`
      : colorType === 'default'
        ? `${theme.palette.text.primary} !important`
        : `${theme.palette.primary.main} !important`,
  whiteSpace: 'nowrap',
  '&:hover': {
    textDecoration: 'underline'
  }
}))
