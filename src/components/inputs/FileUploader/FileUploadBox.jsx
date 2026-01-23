'use client'

// MUI Imports
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid2'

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
  defaultText = DEFAULT_TEXT,
  readOnly = false
}) => {
  const renderFilePreview = file => {
    // URL이 있으면 URL 사용 (서버에서 받은 이미지), 없으면 로컬 파일 사용
    const imageUrl = file.url || file.preview || (file.type?.startsWith('image') ? URL.createObjectURL(file) : null)

    if (imageUrl) {
      return (
        <Box
          sx={{
            width: '160px',
            height: '128px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'action.hover',
            borderRadius: '6px'
          }}
        >
          <Box
            component='img'
            src={imageUrl}
            alt={file.name}
            sx={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
              display: 'block'
            }}
          />
        </Box>
      )
    } else {
      return (
        <Box
          sx={{
            width: '160px',
            height: '128px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'action.focus',
            borderRadius: '6px',
            margin: '0 auto'
          }}
        >
          <Typography variant='body2' color='text.disabled'>
            NO PREVIEW
          </Typography>
        </Box>
      )
    }
  }

  return (
    <DropzoneWrapper disabled={readOnly}>
      <Box
        sx={{
          px: '25px',
          py: 4,
          minHeight: '280px',
          maxHeight: '500px',
          overflow: 'auto',
          ...(files.length === 0 && {
            display: 'flex',
            alignItems: 'center'
          })
        }}
      >
        <div
          {...(readOnly ? {} : getRootProps({ className: 'dropzone' }))}
          style={{ width: '100%', height: files.length === 0 ? 'auto' : '100%' }}
        >
          {!readOnly && <input {...getInputProps()} />}
          {files.length === 0 ? (
            <Box
              sx={{
                display: 'flex',
                textAlign: 'center',
                alignItems: 'center',
                flexDirection: 'column',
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
                  backgroundColor: 'action.focus'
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
            <Grid container spacing={6} sx={{ justifyContent: 'flex-start' }}>
              {files.map(file => (
                <Grid key={file.name}>
                  <Card
                    sx={{
                      backgroundColor: 'background.paper',
                      width: '180px'
                    }}
                  >
                    <CardContent
                      sx={{
                        p: 2,
                        '&:last-child': { pb: 2 },
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center'
                      }}
                    >
                      {renderFilePreview(file)}
                      <Box sx={{ width: '160px', mt: 2 }}>
                        <Typography
                          variant='overline'
                          sx={{
                            fontWeight: 500,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            display: 'block',
                            mb: 0.5
                          }}
                        >
                          {file.name}
                        </Typography>
                        {file.size > 0 && (
                          <Typography variant='mini' color='text.secondary' sx={{ display: 'block' }}>
                            {file.size / 1024 > 1024
                              ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                              : `${(file.size / 1024).toFixed(1)} KB`}
                          </Typography>
                        )}
                      </Box>
                      {!readOnly && (
                        <Button
                          variant='outlined'
                          color='error'
                          size='small'
                          fullWidth
                          onClick={e => {
                            e.stopPropagation()
                            onRemoveFile(file)
                          }}
                          sx={{ mt: 2 }}
                        >
                          삭제
                        </Button>
                      )}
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
