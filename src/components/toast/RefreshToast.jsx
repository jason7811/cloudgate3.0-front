'use client'

import { Box, Typography } from '@mui/material'
import { useTheme } from '@mui/material/styles'

const RefreshToast = ({ message, leftIcon = 'tabler-refresh', rightIcon, onClose }) => {
  const theme = useTheme()

  const handleRefresh = () => {
    onClose()
    window.location.reload()
  }

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        padding: '12px',
        width: '760px',
        maxWidth: '760px',
        minWidth: '760px',
        backgroundColor: theme.palette.error.main,
        borderRadius: '6px',
        boxShadow: theme.shadows[4]
      }}
    >
      {/* 왼쪽 아이콘 */}
      {leftIcon && (
        <Box
          padding='4px'
          backgroundColor='text.white'
          borderRadius='6px'
          sx={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}
        >
          <i className={leftIcon} style={{ fontSize: '22px', color: theme.palette.error.main }} />
        </Box>
      )}

      {/* 텍스트 */}
      <Typography variant='body1' color='text.white' sx={{ flex: 1, textAlign: 'left', marginLeft: '16px' }}>
        {message}
      </Typography>

      {/* 오른쪽 아이콘 */}
      {rightIcon && (
        <Box
          padding='7px'
          color='text.white'
          borderRadius='6px'
          sx={{
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            '&:hover': { backgroundColor: 'var(--mui-palette-error-dark)', cursor: 'pointer' }
          }}
          onClick={handleRefresh}
        >
          <i className={rightIcon} style={{ fontSize: '20px' }} />
        </Box>
      )}
    </Box>
  )
}

export default RefreshToast
