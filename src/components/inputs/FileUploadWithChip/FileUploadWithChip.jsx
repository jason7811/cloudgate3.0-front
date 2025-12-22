import { Box, Typography, Button, Chip, Tooltip } from '@mui/material'
import { alpha } from '@mui/material/styles'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'

const FileUploadWithChip = ({
  label,
  accept = '.pdf,.jpg,.jpeg,.png',
  maxFileSizeMB = 2,
  uploadedFile,
  fileInputRef,
  onFileChange,
  onRemoveFile,
  useBytesToMB = false,
  useStorage = 'true',
  disabled = false,
  noContentlabel = '업로드된 파일이 없습니다.'
}) => {
  const bytesToMB = ({ bytes, fixed = 2 }) => {
    return (bytes / (1024 * 1024)).toFixed(fixed)
  }

  const handleDownloadFile = () => {
    if (!uploadedFile) return

    // Blob URL 생성
    const url = URL.createObjectURL(uploadedFile)
    const link = document.createElement('a')
    link.href = url
    link.download = uploadedFile.name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    // 메모리 해제
    URL.revokeObjectURL(url)
  }

  return (
    <Box>
      {useStorage === 'true' && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Typography variant='InputLabel' color='text.primary'>
            {label}
          </Typography>
          {useBytesToMB && (
            <TextCountLabel
              label=''
              value={uploadedFile ? parseFloat(bytesToMB({ bytes: uploadedFile.size, fixed: 2 })) : 0}
              limit={maxFileSizeMB}
              unit='MB'
              typoType='body2'
              sx={{ mt: 0 }}
            />
          )}
        </Box>
      )}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Button
          variant='contained'
          color='primary'
          component='label'
          size='small'
          disabled={disabled}
          sx={{ px: '14px', py: '6px' }}
        >
          파일 업로드
          <input ref={fileInputRef} type='file' hidden accept={accept} onChange={onFileChange} disabled={disabled} />
        </Button>
        {uploadedFile ? (
          <Tooltip title={uploadedFile.name} arrow>
            <Chip
              label={`${uploadedFile.name}`}
              onDelete={onRemoveFile}
              onClick={handleDownloadFile}
              color='secondary'
              variant='tonal'
              sx={{
                maxWidth: '100%',
                cursor: 'pointer',
                '&.MuiChip-root:hover': {
                  backgroundColor: theme => `${alpha(theme.palette.secondary.main, 0.4)} !important`
                }
              }}
            />
          </Tooltip>
        ) : (
          <Typography variant='body2'>{noContentlabel}</Typography>
        )}
      </Box>
    </Box>
  )
}

export default FileUploadWithChip
