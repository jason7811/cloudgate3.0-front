import { Box, Typography } from '@mui/material'

export default function TextCountLabel({ label, value, limit, unit, typoType = 'caption', sx }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, ...sx }}>
      <Typography variant={typoType} color='text.disabled' component='span'>
        {label && `${label} `}(
      </Typography>
      <Typography variant={typoType} component='span' sx={{ color: 'error.main' }}>
        {value}
        {unit && `${unit}`}
      </Typography>
      <Typography variant={typoType} color='text.disabled' component='span'>
        /{limit}
        {unit && `${unit}`})
      </Typography>
    </Box>
  )
}
