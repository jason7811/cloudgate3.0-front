import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CustomTextField from '@core/components/mui/TextField'

const BaseInfoItem = ({ label, value, content, readOnly = false }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        alignItems: 'center',
        gap: 3,
        py: '2px',
        px: 6
      }}
    >
      <Box sx={{ width: '80px', minWidth: '80px', flexShrink: 0 }}>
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
          placeholder='-'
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
