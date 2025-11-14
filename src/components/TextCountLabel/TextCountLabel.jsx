import { Box, Typography } from '@mui/material'

export default function TextCountLabel({ label, value, limit, unit }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
      <Typography variant='caption' color='text.disabled' component='span'>
        {label && `${label} `}(
      </Typography>
      <Typography variant='caption' component='span' sx={{ color: 'primary.main' }}>
        {value}
      </Typography>
      <Typography variant='caption' color='text.disabled' component='span'>
        /{limit}){unit && ` ${unit}`}
      </Typography>
    </Box>
  )
}
