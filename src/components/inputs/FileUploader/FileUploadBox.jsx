'use client'

// MUI Imports
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import IconButton from '@mui/material/IconButton'
import { alpha } from '@mui/material/styles'

// Component Imports
import { DropzoneWrapper } from '@/utils/dropzone'

/**
 * FileUploadBox - 이미지 업로드 전용 드롭존
 * jpg, jpeg, gif, tiff, png 파일만 지원
 */
const FileUploadBox = ({ getRootProps, getInputProps, files, onRemoveFile, dropzoneDisabled }) => {
  return (
    <DropzoneWrapper disabled={dropzoneDisabled}>
      <Box sx={{ px: '25px', py: 4 }}>
        <div {...getRootProps({ className: 'dropzone' })}>
          <input {...getInputProps()} />
          <Box sx={{ display: 'flex', textAlign: 'center', alignItems: 'center', flexDirection: 'column' }}>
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
              설문에 사용할 이미지를 등록해주세요.
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.disabled' }}>
              가로 (600 px 이상) x 세로 (600 px 이하) 사이즈의 jpg, jpeg, gif, tiff, png 파일만 등록 가능합니다.
            </Typography>
          </Box>
        </div>
        {files.length > 0 && (
          <List>
            {files.map(file => (
              <ListItem key={file.name}>
                <div className='file-details'>
                  <Typography className='file-name'>{file.name}</Typography>
                  <Typography className='file-size' variant='body2'>
                    {file.size / 1024 > 1024
                      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                      : `${(file.size / 1024).toFixed(1)} KB`}
                  </Typography>
                </div>
                <IconButton onClick={() => onRemoveFile(file)}>
                  <i className='tabler-x' fontSize={20} />
                </IconButton>
              </ListItem>
            ))}
          </List>
        )}
      </Box>
    </DropzoneWrapper>
  )
}

export default FileUploadBox
