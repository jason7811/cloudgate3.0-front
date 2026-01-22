'use client'

// MUI Imports
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid2'
import { alpha } from '@mui/material/styles'

// Component Imports
import { DropzoneWrapper } from '@/utils/dropzone'

const DEFAULT_TEXT = {
  title: '설문에 사용할 이미지를 등록해주세요.',
  description: '가로 (600 px 이상) x 세로 (600 px 이하) 사이즈의 jpg, jpeg, gif, tiff, png 파일만 등록 가능합니다.'
}

/**
 * FileUploadBox - 이미지 업로드 전용 드롭존
 * jpg, jpeg, gif, tiff, png 파일만 지원
 */
const FileUploadBox = ({
  getRootProps,
  getInputProps,
  files,
  onRemoveFile,
  dropzoneDisabled,
  defaultText = DEFAULT_TEXT
}) => {
  const renderFilePreview = file => {
    if (file.type.startsWith('image')) {
      return (
        <Box
          component='img'
          src={URL.createObjectURL(file)}
          alt={file.name}
          sx={{
            width: '100%',
            height: '180px',
            objectFit: 'cover',
            borderRadius: 1
          }}
        />
      )
    } else {
      return (
        <Box
          sx={{
            width: '100%',
            height: '180px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'action.hover',
            borderRadius: 1
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                backgroundColor: 'action.selected',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                mb: 1
              }}
            >
              <i className='tabler-check' style={{ fontSize: '40px', color: 'var(--mui-palette-success-main)' }} />
            </Box>
            <Typography variant='body2' color='text.secondary'>
              NO PREVIEW
            </Typography>
          </Box>
        </Box>
      )
    }
  }

  return (
    <DropzoneWrapper disabled={false}>
      <Box sx={{ px: '25px', py: 4, minHeight: '280px', maxHeight: '500px', overflow: 'auto' }}>
        <div {...getRootProps({ className: 'dropzone' })}>
          <input {...getInputProps()} />
          {files.length === 0 ? (
            <Box
              sx={{
                display: 'flex',
                textAlign: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                minHeight: '200px',
                justifyContent: 'center'
              }}
            >
              <Box
                sx={{
                  mb: 8.75,
                  width: 48,
                  height: 48,
                  display: 'flex',
                  borderRadius: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: theme => alpha(theme.palette.primary.main, 0.08)
                }}
              >
                <i className='tabler-upload' fontSize='1.75rem' />
              </Box>
              <Typography variant='body1' color='text.primary'>
                {defaultText.title}
              </Typography>
              <Typography variant='body2' sx={{ color: 'text.disabled' }}>
                {defaultText.description}
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {files.map(file => (
                <Grid key={file.name}>
                  <Card
                    sx={{
                      border: '1px dashed',
                      borderColor: 'divider',
                      backgroundColor: 'background.paper'
                    }}
                  >
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                      {renderFilePreview(file)}
                      <Box sx={{ mt: 2 }}>
                        <Typography
                          variant='body2'
                          sx={{
                            fontWeight: 500,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {file.name}
                        </Typography>
                        <Typography variant='caption' color='text.secondary'>
                          {file.size / 1024 > 1024
                            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                            : `${(file.size / 1024).toFixed(1)} KB`}
                        </Typography>
                      </Box>
                      <Button
                        fullWidth
                        variant='outlined'
                        color='error'
                        size='small'
                        onClick={e => {
                          e.stopPropagation()
                          onRemoveFile(file)
                        }}
                        sx={{ mt: 2 }}
                      >
                        삭제
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </div>
      </Box>
    </DropzoneWrapper>
  )
}

export default FileUploadBox
