import * as React from 'react'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

const WaitingSelectBox = () => {
  const [anchorEl, setAnchorEl] = React.useState(null)
  const open = Boolean(anchorEl)
  const handleClick = event => {
    setAnchorEl(event.currentTarget)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }

  return (
    <>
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
        onClick={handleClick}
      >
        <i
          className='tabler-message-circle-2'
          style={{ fontSize: '20px', color: 'var(--mui-palette-primary-contrastText)' }}
        />
        <Typography variant='body2Medium' color='text.white'>
          Waiting
        </Typography>
      </Box>

      <Menu
        id='waiting-select-box-menu'
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          list: {
            'aria-labelledby': 'waiting-select-box'
          }
        }}
      >
        <MenuItem onClick={handleClose}>Waiting</MenuItem>
        <MenuItem onClick={handleClose}>Waiting</MenuItem>
      </Menu>
    </>
  )
}

export default WaitingSelectBox
