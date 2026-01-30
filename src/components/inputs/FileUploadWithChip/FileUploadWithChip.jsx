'use client'

import { Box, Typography } from '@mui/material'

import FileUploadButton from './FileUploadButton'
import FileUploadChip from './FileUploadChip'
import FileUploadLabel from './FileUploadLabel'

const FileUploadWithChip = ({
  label,
  accept = '.pdf,.jpg,.jpeg,.png',
  maxFileSizeMB = 2,
  uploadedFile,
  uploadedFileUrl,
  fileInputRef,
  onFileChange,
  onRemoveFile,
  useBytesToMB = false,
  useStorage = 'true',
  disabled = false,
  noContentlabel = '업로드된 파일이 없습니다.',

  // Button props
  buttonLabel = '파일 업로드',
  buttonSize = 'small',
  buttonVariant = 'contained',
  buttonColor = 'primary',
  buttonSx = { px: '14px', py: '6px' },

  // Chip props
  chipColor = 'secondary',
  chipVariant = 'tonal',
  chipSx = {},

  // Label props
  labelVariant = 'InputLabel',
  labelSx = {}
}) => {
  const handleDownloadFile = () => {
    if (!uploadedFile && !uploadedFileUrl) return

    // Blob URL 생성
    const url = uploadedFileUrl ? uploadedFileUrl : URL.createObjectURL(uploadedFile)
    const link = document.createElement('a')

    link.href = url
    link.download = uploadedFileUrl ? uploadedFileUrl : uploadedFile.name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // 메모리 해제
    URL.revokeObjectURL(url)
  }

  return (
    <Box>
      {useStorage === 'true' && (
        <FileUploadLabel
          label={label}
          uploadedFile={uploadedFile}
          useBytesToMB={useBytesToMB}
          maxFileSizeMB={maxFileSizeMB}
          variant={labelVariant}
          sx={labelSx}
        />
      )}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <FileUploadButton
          fileInputRef={fileInputRef}
          accept={accept}
          onFileChange={onFileChange}
          disabled={disabled}
          label={buttonLabel}
          size={buttonSize}
          variant={buttonVariant}
          color={buttonColor}
          sx={buttonSx}
        />
        {uploadedFile || uploadedFileUrl ? (
          <FileUploadChip
            uploadedFileUrl={uploadedFileUrl}
            uploadedFile={uploadedFile}
            onDelete={onRemoveFile}
            onClick={handleDownloadFile}
            color={chipColor}
            variant={chipVariant}
            sx={chipSx}
          />
        ) : (
          <Typography variant='body2'>{noContentlabel}</Typography>
        )}
      </Box>
    </Box>
  )
}

export default FileUploadWithChip
