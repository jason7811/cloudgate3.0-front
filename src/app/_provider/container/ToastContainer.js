'use client'

import { Box, useMediaQuery, useTheme } from '@mui/material'
import { useSettings } from '@core/hooks/useSettings'

const ToastContainer = ({ children }) => {
  const theme = useTheme()
  const { settings } = useSettings()
  const { layout = 'vertical', navHidden = false } = settings || {}
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'))

  return (
    <Box
      sx={{
        '& > div': {
          left: `${theme.spacing(6)} !important`,
          right: `${theme.spacing(6)} !important`,
          bottom: `${theme.spacing(6)} !important`,
          top: layout === 'horizontal' && !navHidden ? '139px !important' : '75px !important',
          zIndex: isMobile ? `${theme.zIndex.drawer - 1} !important` : `${theme.zIndex.drawer + 1} !important`
        },
        '& .react-hot-toast': {
          fontWeight: 400,
          letterSpacing: '0.14px',
          boxShadow: theme.shadows[4],
          color: 'var(--mui-palette-text-primary)',
          borderRadius: theme.shape.borderRadius,
          fontSize: theme.typography.body1.fontSize,
          background: theme.palette.background.paper,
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
