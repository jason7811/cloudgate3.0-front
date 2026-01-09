import { Box, Typography } from '@mui/material'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'

const bytesToMB = ({ bytes, fixed = 2 }) => {
  return (bytes / (1024 * 1024)).toFixed(fixed)
}

const FileUploadLabel = ({
  label,
  uploadedFile,
  useBytesToMB = false,
  maxFileSizeMB = 2,
  variant = 'InputLabel',
  sx = {}
}) => {
  if (!label) return null

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, ...sx }}>
      <Typography variant={variant} color='text.primary'>
        {label}
      </Typography>
      {useBytesToMB && uploadedFile && (
        <TextCountLabel
          label=''
          value={parseFloat(bytesToMB({ bytes: uploadedFile.size, fixed: 2 }))}
          limit={maxFileSizeMB}
          unit='MB'
          typoType='body2'
          sx={{ mt: 0 }}
        />
      )}
    </Box>
  )
}

export default FileUploadLabel

