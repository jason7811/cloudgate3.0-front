import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

export default function LabelWithCount({ label, value = '', limit, required = false, fontSize }) {
  const theme = useTheme()
  const defaultFontSize = fontSize || theme.typography.body2.fontSize

  return (
    <Box display='flex' alignItems='center' gap={0.5}>
      <Typography sx={{ fontWeight: 500, fontSize: defaultFontSize }}>{label}</Typography>
      {required && (
        <Typography color='error.main' sx={{ fontSize: defaultFontSize }}>
          *
        </Typography>
      )}
      {limit !== undefined && (
        <Typography
          sx={{
            color: value?.length >= limit ? 'error.main' : 'text.disabled',
            fontSize: '0.75rem',
            ml: 0.5,
            transform: 'translateY(1px)'
          }}
        >
          ({value?.length || 0}/{limit})
        </Typography>
      )}
    </Box>
  )
}
