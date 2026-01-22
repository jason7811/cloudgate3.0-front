'use client'

import { Chip, Tooltip } from '@mui/material'
import { alpha } from '@mui/material/styles'

const FileUploadChip = ({
  uploadedFile,
  onDelete,
  onClick,
  color = 'secondary',
  variant = 'tonal',
  showTooltip = false,
  sx = {},
  ...props
}) => {
  if (!uploadedFile) return null

  const handleClick = () => {
    if (onClick) {
      onClick()
    } else {
      // 기본 다운로드 동작
      const url = URL.createObjectURL(uploadedFile)
      const link = document.createElement('a')

      link.href = url
      link.download = uploadedFile.name
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }
  }

  const chip = (
    <Chip
      label={uploadedFile.name}
      onDelete={onDelete}
      onClick={handleClick}
      color={color}
      variant={variant}
      sx={{
        maxWidth: '100%',
        cursor: 'pointer',
        '&.MuiChip-root:hover': {
          backgroundColor: theme => `${alpha(theme.palette.secondary.main, 0.4)} !important`
        },
        '& .MuiChip-label': {
          typography: 'chip',
          color: 'text.primary'
        },
        ...sx
      }}
      {...props}
    />
  )

  return showTooltip ? (
    <Tooltip title={uploadedFile.name} arrow>
      {chip}
    </Tooltip>
  ) : (
    chip
  )
}

export default FileUploadChip
