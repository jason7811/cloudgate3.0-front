'use client'

// MUI Imports
import Box from '@mui/material/Box'

// ** 인증 페이지 폼 래퍼 (공통 스타일)
export default function AuthForm({ children, sx, maxWidth = 400, ...props }) {
  return (
    <Box
      component='form'
      noValidate
      autoComplete='off'
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        width: '100%',
        maxWidth,
        ...sx
      }}
      {...props}
    >
      {children}
    </Box>
  )
}
