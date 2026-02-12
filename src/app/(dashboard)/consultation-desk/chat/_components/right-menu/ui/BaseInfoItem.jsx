import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CustomTextField from '@core/components/mui/TextField'

const BaseInfoItem = ({
  label,
  value,
  content,
  readOnly = false,
  labelMaxWidth = '80px',
  placeholder = '-',
  displayValue
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        alignItems: 'center',
        gap: 3,
        py: '2px',
        px: 6,
        width: '100%'
      }}
    >
      <Box sx={{ width: labelMaxWidth, minWidth: labelMaxWidth, flexShrink: 0 }}>
        <Typography variant='InputLabel' color='text.subtitle' sx={{ whiteSpace: 'nowrap' }}>
          {label}
        </Typography>
      </Box>
      {content ? (
        content
      ) : (
        <CustomTextField
          fullWidth
          name={value}
          value={displayValue != null ? String(displayValue) : ''}
          placeholder={placeholder}
          sx={{ width: '100%' }}
          InputProps={{
            readOnly: readOnly
          }}
        />
      )}
    </Box>
  )
}

export default BaseInfoItem
