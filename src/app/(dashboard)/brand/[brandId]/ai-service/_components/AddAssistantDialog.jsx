'use client'

import { useCallback, useState, useRef } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'
import DialogActions from '@mui/material/DialogActions'
import Fade from '@mui/material/Fade'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CustomDialogTitle from '@/components/BaseDialog/CustomDialogTitle'
import { useAlert } from '@/components/AlertTwc'
import CustomTextField from '@core/components/mui/TextField'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import FileUploadWithChip from '@/components/FileUploadWithChip'
import { bytesToMB } from '@/features/brand/brand-manager/lib/utils'
import { MAX_FILE_SIZE_MB } from '@/features/brand/brand-manager/lib/constants'
import TextCountLabel from '@/components/TextCountLabel/TextCountLabel'

// 어시스턴트명 검증 스키마 (50자 제한)
const assistantNameSchema = yup.object().shape({
  assistantName: yup.string().required('어시스턴트명을 입력해주세요.').max(50, '어시스턴트명은 50자 이하여야 합니다.')
})

const AddAssistantDialog = ({ isOpen, callbackClose }) => {
  const defaultValues = {
    assistantName: ''
  }

  const [uploadedFile, setUploadedFile] = useState(null)
  const fileInputRef = useRef(null)

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues,
    mode: 'onChange',
    resolver: yupResolver(assistantNameSchema)
  })

  const assistantName = watch('assistantName')
  const nameCount = (assistantName || '').length

  const { open, handleClose: originalHandleClose } = useAlert(null, {
    isOpen,
    callbackEvent: callbackClose
  })

  // 파일 변경 핸들러
  const handleFileChange = event => {
    const file = event.target.files?.[0]
    if (file) {
      setUploadedFile(file)
    }
  }

  // 파일 제거 핸들러
  const handleRemoveFile = () => {
    setUploadedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // 파일 다운로드 핸들러
  const handleDownloadFile = () => {
    if (!uploadedFile) return

    const url = URL.createObjectURL(uploadedFile)
    const link = document.createElement('a')
    link.href = url
    link.download = uploadedFile.name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  // 샘플 다운로드 핸들러
  const handleSampleDownload = () => {
    // TODO: 샘플 파일 다운로드 로직 구현
    console.log('샘플 다운로드')
  }

  // Dialog 닫을 때 폼 및 파일 초기화
  const handleClose = useCallback(
    (event, reason) => {
      reset(defaultValues)
      setUploadedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      originalHandleClose(event, reason)
    },
    [reset, defaultValues, originalHandleClose]
  )

  // 등록 핸들러
  const onSubmit = data => {
    console.log('등록', data, uploadedFile)
    // TODO: 등록 로직 구현
    handleClose()
  }

  return (
    <>
      <Dialog
        maxWidth={false}
        open={open}
        onClose={handleClose}
        disableEnforceFocus
        TransitionComponent={Fade}
        PaperProps={{
          sx: {
            width: '650px',
            maxWidth: '650px'
          }
        }}
      >
        <CustomDialogTitle title='어시스턴트 등록' />

        <DialogContent>
          <Grid container spacing={4} sx={{ px: '28px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {/* 어시스턴트명 */}
            <Grid size={12}>
              <Controller
                name='assistantName'
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    labelText='어시스턴트명'
                    required
                    maxLength={50}
                    value={field.value || ''}
                    placeholder='어시스턴트명을 입력하세요.'
                    error={Boolean(errors.assistantName)}
                    {...(errors.assistantName && { helperText: errors.assistantName.message })}
                  />
                )}
              />
            </Grid>

            {/* 샘플 다운로드 */}
            <Grid size={12} sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 2 }}>
              <Button variant='tonal' color='success' onClick={handleSampleDownload} size='small'>
                샘플 다운로드
              </Button>
              <Typography variant='body2' color='text.secondary'>
                샘플 파일을 다운로드하여 정보를 작성합니다.
              </Typography>
            </Grid>

            {/* 파일 업로드 */}
            <Grid size={12}>
              <FileUploadWithChip
                label='파일 업로드'
                accept='.pdf,.jpg,.jpeg,.png'
                maxFileSizeMB={MAX_FILE_SIZE_MB}
                uploadedFile={uploadedFile}
                fileInputRef={fileInputRef}
                onFileChange={handleFileChange}
                onRemoveFile={handleRemoveFile}
                onDownloadFile={handleDownloadFile}
                bytesToMB={bytesToMB}
                useStorage='false'
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
          <Button variant='tonal' color='secondary' onClick={handleClose}>
            취소
          </Button>
          <Button variant='contained' color='primary' onClick={handleSubmit(onSubmit)}>
            등록
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default AddAssistantDialog
