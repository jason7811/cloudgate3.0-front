'use client'

// MUI Imports
import Box from '@mui/material/Box'

// ** 인증 페이지 버튼 묶음 (공통 스타일)
export default function AuthButtonGroup({ children, direction = 'column', gap = 3, justifyContent, sx, ...props }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: direction,
        gap,
        justifyContent,
        ...sx
      }}
      {...props}
    >
      {children}
    </Box>
  )
}
