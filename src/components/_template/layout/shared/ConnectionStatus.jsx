'use client'

import { useState } from 'react'

import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

function ConnectionStatus({ className }) {
  const [isConnected, setIsConnected] = useState(true)
  const theme = useTheme()

  const handleToggle = () => {
    setIsConnected(prev => !prev)
  }

  return (
    <Button
      variant='outlined'
      onClick={handleToggle}
      className={className}
      sx={{
        borderColor: theme.palette.divider,
        color: theme.palette.text.primary,
        ...theme.typography.ButtonSmall,
        padding: '9px 15px',

        boxSizing: 'border-box'
      }}
      startIcon={
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: isConnected ? theme.palette.success.main : theme.palette.secondary.mainOpacity
            }}
          />
          <i
            className='tabler-message-circle-2'
            style={{
              fontSize: '16px',
              width: '16px',
              height: '16px'
            }}
          />
        </Box>
      }
    >
      <Typography variant='ButtonSmall'>채팅 상담</Typography>
    </Button>
  )
}

export default ConnectionStatus
