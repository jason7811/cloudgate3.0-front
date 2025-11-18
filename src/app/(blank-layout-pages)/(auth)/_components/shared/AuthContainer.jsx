'use client'

// MUI Imports
import Box from '@mui/material/Box'

// ** 인증 페이지 컨테이너 (공통 레이아웃)
export default function AuthContainer({ children, sx, ...props }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        ...sx
      }}
      {...props}
    >
      {children}
    </Box>
  )
}
