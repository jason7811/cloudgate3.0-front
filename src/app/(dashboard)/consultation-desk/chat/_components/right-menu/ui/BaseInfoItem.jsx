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
  displayValue,
  onChange,
  onKeyPress,
  alignItems: alignItemsProp = 'center'
}) => {
  const isStart = alignItemsProp === 'start'
  const fieldValue = displayValue != null ? String(displayValue) : ''
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        alignItems: alignItemsProp,
        gap: 3,
        py: '2px',
        px: 6,
        width: '100%'
      }}
    >
      <Box sx={{ width: labelMaxWidth, minWidth: labelMaxWidth, flexShrink: 0 }}>
        <Typography variant='InputLabel' color='text.subtitle' sx={{ whiteSpace: 'nowrap', ...(isStart && { mt: 1 }) }}>
          {label}
        </Typography>
      </Box>
      {content ? (
        content
      ) : (
        <CustomTextField
          fullWidth
          name={value}
          value={fieldValue}
          placeholder={placeholder}
          onChange={onChange}
          onKeyPress={onKeyPress}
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
