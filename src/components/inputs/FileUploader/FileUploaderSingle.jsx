'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

// Third-party Imports
import { useDropzone } from 'react-dropzone'

const DEFAULT_TEXT = {
  title: '설문에 사용할 이미지를 등록해주세요.',
  description: '가로 (600 px 이상) x 세로 (600 px 이하) 사이즈의 jpg, jpeg, gif, tiff, png 파일만 등록 가능합니다.'
}

const FileUploaderSingle = ({
  files: externalFiles,
  onRemoveFile,
  dropzoneDisabled,
  dropzoneConfig,
  getRootProps: externalGetRootProps,
  getInputProps: externalGetInputProps,
  defaultText = DEFAULT_TEXT
}) => {
  // States
  const [files, setFiles] = useState([])

  // 외부에서 전달된 files가 있으면 사용, 없으면 내부 state 사용
  // externalFiles가 배열이면 (빈 배열 포함) 사용, undefined이면 내부 files 사용
  const displayFiles = Array.isArray(externalFiles) ? externalFiles : files

  // 외부에서 getRootProps와 getInputProps를 전달받았으면 사용, 없으면 내부에서 생성
  const internalDropzone = useDropzone({
    ...dropzoneConfig,
    disabled: dropzoneDisabled,
    onDrop: acceptedFiles => {
      if (externalFiles === undefined) {
        // 외부에서 files를 관리하지 않는 경우에만 내부 state 업데이트
        setFiles(acceptedFiles.map(file => Object.assign(file)))
      }
    }
  })

  // 외부에서 getRootProps와 getInputProps를 전달받았으면 사용, 없으면 내부에서 생성한 것 사용
  const getRootProps = externalGetRootProps ? externalGetRootProps : internalDropzone.getRootProps
  const getInputProps = externalGetInputProps ? externalGetInputProps : internalDropzone.getInputProps

  const img = displayFiles.map(file => (
    <img
      key={file.name}
      alt={file.name}
      className='single-file-image'
      src={URL.createObjectURL(file)}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        borderRadius: 'var(--mui-shape-borderRadius)'
      }}
    />
  ))

  return (
    <Box
      {...getRootProps({ className: 'dropzone' })}
      sx={{
        height: '100%',
        minHeight: '245px',
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...(displayFiles.length && {
          padding: 0
        })
      }}
    >
      <input {...getInputProps()} />
      {displayFiles.length ? (
        img
      ) : (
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
              backgroundColor: theme => theme.palette.action.focus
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
      )}
    </Box>
  )
}

export default FileUploaderSingle
