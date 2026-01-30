'use client'

import { Box, useMediaQuery, useTheme } from '@mui/material'

const ToastContainer = ({ children }) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'))

  return (
    <Box
      sx={{
        '& > div': {
          top: '96px !important',
          right: '24px !important',
          zIndex: isMobile ? `${theme.zIndex.drawer - 1} !important` : `${theme.zIndex.drawer + 1} !important`
        },

        // 기본 토스트 스타일 (하위 호환성)
        '& .react-hot-toast': {
          fontWeight: 400,
          width: '760px',
          maxWidth: '760px',
          letterSpacing: '0.14px',
          boxShadow: theme.shadows[4],
          color: 'var(--mui-palette-text-white)',
          borderRadius: '6px',
          fontSize: theme.typography.body1.fontSize,
          background: theme.palette.error.main,
          '&>:first-of-type:not([role])>:first-of-type': {
            width: 14,
            height: 14
          }
        }
      }}
    >
      {children}
    </Box>
  )
}

export default ToastContainer
