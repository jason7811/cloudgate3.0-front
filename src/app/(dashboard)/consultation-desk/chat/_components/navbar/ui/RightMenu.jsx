import React from 'react'
import Grid from '@mui/material/Grid2'
import Typography from '@mui/material/Typography'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'
import Box from '@mui/material/Box'
import { IconButton } from '@mui/material'
import { styled } from '@mui/material/styles'
import { badgeClasses } from '@mui/material/Badge'
import Badge from '@/@core/components/mui/Badge'
const AlertBadge = styled(Badge)(({ theme }) => ({
  [`& .${badgeClasses.badge}`]: {
    top: '-10px',
    right: '0px',
    width: '18px',
    height: '18px',
    minWidth: '18px',
    borderRadius: '4px',
    backgroundColor: theme.palette.error.main,
    fontSize: '10px',
    fontWeight: 600
  }
}))

const RightMenu = ({ waitingCount = 0 }) => {
  return (
    <Grid container flexDirection='row' alignItems='center' justifyContent='center' gap={4}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'primary.main',
            borderRadius: '30px',
            p: 1,
            width: '80px',
            px: '12px',
            py: '6px',
            gap: '14px'
          }}
        >
          <i
            className='tabler-message-circle'
            style={{ fontSize: '20px', color: 'var(--mui-palette-primary-contrastText)' }}
          />
          <Typography variant='body2Medium' color='text.white'>
            {waitingCount >= 999 ? '999+' : waitingCount}
          </Typography>
        </Box>
        <InfoTooltip content='RightMenu' sx={{ ml: 1 }} />
      </Box>
      <IconButton size='small' color='primary' variant='outlined'>
        <i className='tabler-bell' style={{ fontSize: '20px', color: 'var(--mui-palette-text-primary)' }} />
        <AlertBadge badgeContent={2} color='error' overlap='circular' />
      </IconButton>
    </Grid>
  )
}

export default RightMenu
