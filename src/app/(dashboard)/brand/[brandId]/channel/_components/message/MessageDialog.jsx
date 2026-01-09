'use client'

// React Imports
import { useState, useEffect, useRef } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Fade from '@mui/material/Fade'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import Radio from '@mui/material/Radio'

// Custom Components Imports
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import CustomTextField from '@/@core/components/mui/TextField'
import FileUploadInput from './FileUploadInput'
import PhoneNumberInputSection from './PhoneNumberInputSection'
// Utils Imports
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'

// Constants Imports
import {
  MESSAGE_DIALOG_TITLE,
  MESSAGE_DIALOG_SUBTITLE,
  RECEIVER_NUMBER_INPUT_INSTRUCTION,
  SENDER_NUMBER_INPUT_INSTRUCTION,
  SERVICE_USAGE_CERTIFICATE_TOOLTIP,
  BUSINESS_CERTIFICATE_TOOLTIP
} from './const'

const MessageDialog = ({ isOpen, onClose, status, isLinked, channel }) => {
  // 파일 업로드 refs
  const certificateFileRef = useRef(null)
  const businessFileRef = useRef(null)

  // 파일 상태
  const [certificateFile, setCertificateFile] = useState(null)
  const [businessFile, setBusinessFile] = useState(null)

  // react-hook-form 설정
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isValid }
  } = useForm({
    defaultValues: {
      certificateFile: null,
      businessFile: null,
      senderNumbers: [''],
      optOutNumber: 'no',
      optOutNumbers: ['']
    },
    mode: 'onChange',
    resolver: yupResolver(VALIDATION_SCHEMAS.message)
  })

  const optOutNumber = watch('optOutNumber')
  const watchedSenderNumbers = watch('senderNumbers')
  const watchedOptOutNumbers = watch('optOutNumbers')

  // channel이 변경되면 초기값 업데이트
  useEffect(() => {
    if (isOpen) {
      const initialSenderNumbers = channel?.messageSenderNumbers || ['']
      const initialOptOutNumbers = channel?.messageOptOutNumbers || ['']

      // 연동 완료, 연동 요청 중, 반려 상태일 때 파일 경로가 있으면 파일명만 추출하여 표시용 객체 생성
      let initialCertificateFile = null
      let initialBusinessFile = null

      // 연동 완료, 연동 요청 중, 반려 상태일 때 파일 표시
      if (isLinked || status === 'pending' || status === 'rejected') {
        if (channel?.messageCertificateFile) {
          // 파일 경로에서 파일명만 추출
          const fileName = channel.messageCertificateFile.split('/').pop()
          const fileDisplay = { name: fileName }
          initialCertificateFile = fileDisplay
          setCertificateFile(fileDisplay)
          setValue('certificateFile', fileDisplay, { shouldValidate: true })
        }

        if (channel?.messageBusinessFile) {
          // 파일 경로에서 파일명만 추출
          const fileName = channel.messageBusinessFile.split('/').pop()
          const fileDisplay = { name: fileName }
          initialBusinessFile = fileDisplay
          setBusinessFile(fileDisplay)
          setValue('businessFile', fileDisplay, { shouldValidate: true })
        }
      }

      reset({
        certificateFile: initialCertificateFile,
        businessFile: initialBusinessFile,
        senderNumbers: initialSenderNumbers,
        optOutNumber: channel?.messageOptOutNumber || 'no',
        optOutNumbers: initialOptOutNumbers
      })

      // 연동 전 상태일 때만 파일 초기화
      if (!isLinked && status !== 'pending' && status !== 'rejected') {
        setCertificateFile(null)
        setBusinessFile(null)
        if (certificateFileRef.current) certificateFileRef.current.value = ''
        if (businessFileRef.current) businessFileRef.current.value = ''
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, channel, isLinked, status, reset])

  // 파일 변경 핸들러
  const handleFileChange = (type, event) => {
    const file = event.target.files?.[0]
    if (file) {
      if (type === 'certificate') {
        setCertificateFile(file)
        setValue('certificateFile', file, { shouldValidate: true })
      } else {
        setBusinessFile(file)
        setValue('businessFile', file, { shouldValidate: true })
      }
    }
  }

  // 파일 제거 핸들러
  const handleRemoveFile = type => {
    if (type === 'certificate') {
      setCertificateFile(null)
      setValue('certificateFile', null, { shouldValidate: true })
      if (certificateFileRef.current) certificateFileRef.current.value = ''
    } else {
      setBusinessFile(null)
      setValue('businessFile', null, { shouldValidate: true })
      if (businessFileRef.current) businessFileRef.current.value = ''
    }
  }

  // 연동 버튼 활성화 여부
  const isSubmitEnabled = () => {
    if (isLinked) return true
    if (!isValid) return false

    const hasValidSenderNumber = watchedSenderNumbers?.some(num => num && num.trim() !== '')
    if (!hasValidSenderNumber) return false

    if (optOutNumber === 'yes') {
      const hasValidOptOutNumber = watchedOptOutNumbers?.some(num => num && num.trim() !== '')
      if (!hasValidOptOutNumber) return false
    }

    return true
  }

  // 연동 완료 또는 연동 요청 중일 때는 수정 불가, 반려일 때는 수정 가능
  const isInputDisabled = isLinked || status === 'pending'
  const isRejected = status === 'rejected'
  // 연동 완료 또는 연동 요청 중일 때는 Chip으로 표시 (수정 불가 상태)
  const isReadOnly = isLinked || status === 'pending'

  const getStatusText = () => {
    if (isLinked) return '연동 완료'
    if (status === 'pending') return '연동 요청 중'
    if (status === 'rejected') return '반려'
    return '연동 전'
  }

  const onSubmit = data => {
    console.log('연동 요청:', data)
    onClose()
  }

  return (
    <Dialog maxWidth='sm' fullWidth open={isOpen} onClose={onClose} TransitionComponent={Fade}>
      <CustomDialogTitle title={MESSAGE_DIALOG_TITLE} subtitle={MESSAGE_DIALOG_SUBTITLE} />
      <DialogContent sx={{ px: 11, py: 6 }}>
        <Grid container spacing={4} component='form' id='message-form' onSubmit={handleSubmit(onSubmit)}>
          {/* 제출 서류 첨부 */}
          <Grid size={12}>
            <Typography variant='InputLabel' color='text.primary'>
              제출 서류 첨부
            </Typography>
            <span style={{ color: 'var(--mui-palette-error-main)' }}> *</span>
            <Grid container spacing={4} sx={{ mt: 0 }}>
              <Grid size={6}>
                <FileUploadInput
                  label='통신서비스 이용 증명원'
                  tooltip={SERVICE_USAGE_CERTIFICATE_TOOLTIP}
                  file={certificateFile}
                  fileRef={certificateFileRef}
                  onFileChange={e => handleFileChange('certificate', e)}
                  onRemoveFile={() => handleRemoveFile('certificate')}
                  disabled={isInputDisabled}
                  isLinked={isReadOnly}
                />
              </Grid>
              <Grid size={6}>
                <FileUploadInput
                  label='사업자 등록증 또는 재직증명서'
                  tooltip={BUSINESS_CERTIFICATE_TOOLTIP}
                  file={businessFile}
                  fileRef={businessFileRef}
                  onFileChange={e => handleFileChange('business', e)}
                  onRemoveFile={() => handleRemoveFile('business')}
                  disabled={isInputDisabled}
                  isLinked={isReadOnly}
                />
              </Grid>
            </Grid>
          </Grid>

          {/* 발신 번호 */}
          <Grid size={12}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Typography variant='InputLabel' color='text.primary'>
                발신 번호
              </Typography>
              <span style={{ color: 'var(--mui-palette-error-main)' }}> *</span>
              <Typography variant='body2' color='text.secondary'>
                (최대 3개 등록 가능)
              </Typography>
            </Box>
            <PhoneNumberInputSection
              control={control}
              name='senderNumbers'
              errors={errors.senderNumbers}
              disabled={isInputDisabled}
              instruction={SENDER_NUMBER_INPUT_INSTRUCTION}
            />
          </Grid>

          {/* 수신거부 번호 */}
          <Grid size={12}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant='InputLabel' color='text.primary'>
                수신거부 번호
              </Typography>
              <span style={{ color: 'var(--mui-palette-error-main)' }}> *</span>
              <Typography variant='InputLabel' color='text.secondary'>
                (최대 3개 등록 가능)
              </Typography>
            </Box>
            <Controller
              name='optOutNumber'
              control={control}
              render={({ field }) => (
                <RadioGroup
                  {...field}
                  row
                  disabled={isInputDisabled}
                  onChange={e => {
                    field.onChange(e.target.value)
                    if (e.target.value === 'no') {
                      setValue('optOutNumbers', [''], { shouldValidate: true })
                    } else if (e.target.value === 'yes') {
                      const currentOptOutNumbers = watchedOptOutNumbers || []
                      if (currentOptOutNumbers.length === 0) {
                        setValue('optOutNumbers', [''], { shouldValidate: true })
                      }
                    }
                  }}
                >
                  <FormControlLabel value='yes' control={<Radio />} label='사용' />
                  <FormControlLabel value='no' control={<Radio />} label='사용안함' />
                </RadioGroup>
              )}
            />
            {errors.optOutNumber && (
              <Typography variant='caption' color='error.main' sx={{ mt: 0.5, display: 'block' }}>
                {errors.optOutNumber.message}
              </Typography>
            )}

            {/* 수신거부 번호 입력 필드 (사용 선택 시에만 표시) */}
            {optOutNumber === 'yes' && (
              <PhoneNumberInputSection
                control={control}
                name='optOutNumbers'
                errors={errors.optOutNumbers}
                disabled={isInputDisabled}
                showInstruction={false}
              />
            )}

            <Typography variant='body2' color='text.secondary' sx={{ mt: optOutNumber === 'yes' ? -1 : 0 }}>
              {RECEIVER_NUMBER_INPUT_INSTRUCTION}
            </Typography>
          </Grid>

          {/* 연동 상태 */}
          <Grid size={12}>
            <CustomTextField
              fullWidth
              labelText='연동 상태'
              value={getStatusText()}
              InputProps={{
                readOnly: true
              }}
              sx={{
                '& .MuiInputBase-input': {
                  color: isRejected ? 'error.main' : 'text.main'
                }
              }}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
        <Button variant='tonal' color='secondary' onClick={onClose}>
          취소
        </Button>
        <Button type='submit' variant='contained' color='primary' form='message-form' disabled={!isSubmitEnabled()}>
          {isLinked ? '확인' : '연동'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default MessageDialog
