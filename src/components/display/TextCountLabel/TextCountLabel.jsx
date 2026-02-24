import { Box, Typography } from '@mui/material'

export default function TextCountLabel({
  label,
  value,
  limit,
  unit,
  typoType = 'caption',
  justifyContent = 'flex-end',
  sx
}) {
  return (
    <Box sx={{ display: 'flex', justifyContent: justifyContent, mt: 1, ...sx }}>
      <Typography variant={typoType} color='text.disabled' component='span'>
        {label && `${label} `}(
      </Typography>
      <Typography variant={typoType} component='span' sx={{ color: 'error.main' }}>
        {value}
      </Typography>
      <Typography variant={typoType} color='text.disabled' component='span'>
        /{limit}
        {unit && `${unit}`})
      </Typography>
    </Box>
  )
}
