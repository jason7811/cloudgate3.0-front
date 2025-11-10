'use client'

// MUI Imports
import Box from '@mui/material/Box'

// ** 인증 페이지 입력 필드 묶음 (공통 스타일)
export default function AuthFormFields({ children, sx, ...props }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        width: '100%',
        ...sx
      }}
      {...props}
    >
      {children}
    </Box>
  )
}
