import React from 'react'
import { Box } from '@mui/material'
import Typography from '@mui/material/Typography'

const ChatCard = () => {
  return (
    <Box sx={{ width: '100%', height: '100px', borderRadius: '6px', backgroundColor: 'primary.lighterOpacity' }}>
      <Box sx={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: 'primary.main' }} />
      <Typography variant='h6'>ChatCard</Typography>
    </Box>
  )
}

export default ChatCard
