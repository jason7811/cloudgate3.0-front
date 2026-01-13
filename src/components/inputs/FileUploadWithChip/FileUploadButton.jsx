'use client'

import { Button } from '@mui/material'

const FileUploadButton = ({
  fileInputRef,
  accept = '.pdf,.jpg,.jpeg,.png',
  onFileChange,
  disabled = false,
  label = '파일 업로드',
  size = 'small',
  variant = 'contained',
  color = 'primary',
  sx = { px: '14px', py: '6px' },
  ...props
}) => {
  return (
    <Button
      variant={variant}
      color={color}
      component='label'
      size={size}
      disabled={disabled}
      sx={sx}
      {...props}
    >
      {label}
      <input ref={fileInputRef} type='file' hidden accept={accept} onChange={onFileChange} disabled={disabled} />
    </Button>
  )
}

export default FileUploadButton

