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
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'
import { FileUploadInputSection, PhoneNumberInputSection } from './view'

// API
import api from '@/api/brandApi'

// Utils Imports
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'

// Constants Imports
import {
  MESSAGE_DIALOG_TITLE,
  MESSAGE_DIALOG_SUBTITLE,
  RECEIVER_NUMBER_INPUT_INSTRUCTION,
  SENDER_NUMBER_INPUT_INSTRUCTION,
  SERVICE_USAGE_CERTIFICATE_TOOLTIP,
  BUSINESS_CERTIFICATE_TOOLTIP,
  CONFIRM_LINK_DIALOG_MESSAGE
} from './const'

const MessageDialog = ({ isOpen, onClose, status, isLinked, channel, brandId, smsConfig }) => {
  // 파일 업로드 refs
  const certificateFileRef = useRef(null)
  const businessFileRef = useRef(null)

  // 파일 상태 (표시용 객체: { name, size, file } where file is uploaded URL)
  const [certificateFile, setCertificateFile] = useState(null)
  const [businessFile, setBusinessFile] = useState(null)

  // 업로드 상태/에러
  const [uploadingCertificate, setUploadingCertificate] = useState(false)
  const [uploadingBusiness, setUploadingBusiness] = useState(false)
  const [uploadErrorCertificate, setUploadErrorCertificate] = useState(null)
  const [uploadErrorBusiness, setUploadErrorBusiness] = useState(null)

  // 제출/연동 상태
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 연동 해지 다이얼로그 상태
  const [confirmUnlinkDialogOpen, setConfirmUnlinkDialogOpen] = useState(false)
  const [successUnlinkDialogOpen, setSuccessUnlinkDialogOpen] = useState(false)

  // 요청 취소 다이얼로그 상태
  const [confirmCancelRequestDialogOpen, setConfirmCancelRequestDialogOpen] = useState(false)

  // 연동 확인 다이얼로그 상태
  const [confirmLinkDialogOpen, setConfirmLinkDialogOpen] = useState(false)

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

  // 파일 크기 포맷 헬퍼
  const formatBytes = (bytes, decimals = 2) => {
    if (!bytes) return '0 Bytes'
    const k = 1024
    const dm = decimals < 0 ? 0 : decimals
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i]
  }

  // 채널/상세 데이터로 초기값 업데이트
  useEffect(() => {
    if (!isOpen) return

    const source = smsConfig?.settings ?? channel

    const initialSenderNumbers = source?.messageSenderNumbers || ['']
    const initialOptOutNumbers = source?.messageOptOutNumbers || ['']

    let initialCertificateFile = null
    let initialBusinessFile = null

    if (isLinked || status === 'pending' || status === 'rejected') {
      if (source?.messageCertificateFile) {
        const fileName = source.messageCertificateFile.split('/').pop()
        const fileDisplay = { name: fileName, file: source.messageCertificateFile }
        initialCertificateFile = fileDisplay
        setCertificateFile(fileDisplay)
        setValue('certificateFile', fileDisplay, { shouldValidate: true })
      }

      if (source?.messageBusinessFile) {
        const fileName = source.messageBusinessFile.split('/').pop()
        const fileDisplay = { name: fileName, file: source.messageBusinessFile }
        initialBusinessFile = fileDisplay
        setBusinessFile(fileDisplay)
        setValue('businessFile', fileDisplay, { shouldValidate: true })
      }
    }

    reset({
      certificateFile: initialCertificateFile,
      businessFile: initialBusinessFile,
      senderNumbers: initialSenderNumbers,
      optOutNumber: source?.messageOptOutNumber || 'no',
      optOutNumbers: initialOptOutNumbers
    })

    // 연동 전 상태일 때만 파일 입력 초기화
    if (!isLinked && status !== 'pending' && status !== 'rejected') {
      setCertificateFile(null)
      setBusinessFile(null)
      if (certificateFileRef.current) certificateFileRef.current.value = ''
      if (businessFileRef.current) businessFileRef.current.value = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, channel, isLinked, status, reset, smsConfig])

  // 파일 변경 핸들러 — 선택 즉시 업로드하고 응답의 imageUrl을 form 필드에 저장
  const handleFileChange = async (type, event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (type === 'certificate') {
      setUploadErrorCertificate(null)
      setUploadingCertificate(true)
    } else {
      setUploadErrorBusiness(null)
      setUploadingBusiness(true)
    }

    try {
      const formData = new FormData()
      formData.append('file', file)

      // Vue 코드에서 사용하던 loginId 필드가 필요하면 적절한 값으로 세팅하세요.
      const loginId = typeof window !== 'undefined' ? localStorage.getItem('loginId') || '' : ''
      formData.append('loginId', loginId)

      // API 호출: authMultiPartRequest.post('/api/external/fileUpload/sms-channel', formData)
      const res = await api.channelLinkApi().uploadSmsFile({ sendData: formData })
      const json = res?.data ?? res

      if (json?.code && json.code !== 0) {
        throw new Error(json.message || '파일 업로드 실패')
      }

      const imageUrl = json?.data?.imageUrl ?? null
      const fileDisplay = {
        name: file.name,
        size: formatBytes(file.size),
        file: imageUrl // 이 URL을 전체 저장 시에 사용
      }

      if (type === 'certificate') {
        setCertificateFile(fileDisplay)
        setValue('certificateFile', fileDisplay, { shouldValidate: true })
      } else {
        setBusinessFile(fileDisplay)
        setValue('businessFile', fileDisplay, { shouldValidate: true })
      }
    } catch (err) {
      console.error('file upload error', err)
      const msg = err?.message || '파일 업로드 중 오류가 발생했습니다.'
      if (type === 'certificate') setUploadErrorCertificate(msg)
      else setUploadErrorBusiness(msg)
    } finally {
      if (type === 'certificate') setUploadingCertificate(false)
      else setUploadingBusiness(false)
    }
  }

  // 파일 제거 핸들러 (업로드된 URL도 제거)
  const handleRemoveFile = type => {
    if (type === 'certificate') {
      setCertificateFile(null)
      setValue('certificateFile', null, { shouldValidate: true })
      setUploadErrorCertificate(null)
      if (certificateFileRef.current) certificateFileRef.current.value = ''
    } else {
      setBusinessFile(null)
      setValue('businessFile', null, { shouldValidate: true })
      setUploadErrorBusiness(null)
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

  const handleUnlink = () => {
    setConfirmUnlinkDialogOpen(true)
  }

  const handleConfirmUnlinkDialogClose = buttonName => {
    setConfirmUnlinkDialogOpen(false)
    if (buttonName === 'ok') setSuccessUnlinkDialogOpen(true)
  }

  const handleSuccessUnlinkDialogClose = () => {
    setSuccessUnlinkDialogOpen(false)
    onClose()
  }

  const onSubmit = data => {
    if (isLinked) {
      onClose()
      return
    }
    setConfirmLinkDialogOpen(true)
  }

  // 연동 확인 다이얼로그에서 '확인'을 누르면 실제 requestSmsConnect 호출
  const handleConfirmLinkDialogClose = async buttonName => {
    setConfirmLinkDialogOpen(false)
    if (buttonName !== 'ok') return

    // 빌드 sendData (백엔드 필드명에 맞춰 조정)
    const senderNums = watch('senderNumbers') || []
    const optOutNums = watch('optOutNumbers') || []
    const sendData = {
      number1: senderNums[0] || '',
      number2: senderNums[1] || '',
      number3: senderNums[2] || '',
      communicationCertificateFile: certificateFile?.file || '',
      brandCertificateFile: businessFile?.file || '',
      useRefuseNumber: watch('optOutNumber') === 'yes',
      refuseNumber1: optOutNums[0] || '',
      refuseNumber2: optOutNums[1] || '',
      refuseNumber3: optOutNums[2] || ''
    }

    try {
      setIsSubmitting(true)
      const res = await api.channelLinkApi().requestSmsConnect({
        brandId,
        sendData
      })

      onClose({
        action: 'save',
        channelType: 'sms',
        result: res?.data ?? null
      })
    } catch (err) {
      console.error('requestSmsConnect failed', err)
      // TODO: 사용자에게 에러 표시 (토스트 등). 현재는 콘솔에만 로그.
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancelRequest = () => {
    setConfirmCancelRequestDialogOpen(true)
  }

  const handleConfirmCancelDialogClose = buttonName => {
    setConfirmCancelRequestDialogOpen(false)
    if (buttonName === 'ok') onClose()
  }

  const isInputDisabled = isLinked || status === 'pending'
  const isRejected = status === 'rejected'
  const isReadOnly = isLinked || status === 'pending'

  const getStatusText = () => {
    if (isLinked) return '연동 완료'
    if (status === 'pending') return '연동 요청 중'
    if (status === 'rejected') return '반려'
    return '연동 전'
  }

  return (
    <>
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
                  <FileUploadInputSection
                    label='통신서비스 이용 증명원'
                    tooltip={SERVICE_USAGE_CERTIFICATE_TOOLTIP}
                    file={certificateFile}
                    fileRef={certificateFileRef}
                    onFileChange={e => handleFileChange('certificate', e)}
                    onRemoveFile={() => handleRemoveFile('certificate')}
                    disabled={isInputDisabled}
                    isLinked={isReadOnly}
                  />
                  {uploadErrorCertificate && (
                    <Typography variant='caption' color='error.main' sx={{ display: 'block', mt: 0.5 }}>
                      {uploadErrorCertificate}
                    </Typography>
                  )}
                </Grid>

                <Grid size={6}>
                  <FileUploadInputSection
                    label='사업자 등록증 또는 재직증명서'
                    tooltip={BUSINESS_CERTIFICATE_TOOLTIP}
                    file={businessFile}
                    fileRef={businessFileRef}
                    onFileChange={e => handleFileChange('business', e)}
                    onRemoveFile={() => handleRemoveFile('business')}
                    disabled={isInputDisabled}
                    isLinked={isReadOnly}
                  />
                  {uploadErrorBusiness && (
                    <Typography variant='caption' color='error.main' sx={{ display: 'block', mt: 0.5 }}>
                      {uploadErrorBusiness}
                    </Typography>
                  )}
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
                    onChange={e => {
                      if (isLinked) return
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

            {/* 연동 상태 (필드와 버튼을 분리하여 버튼이 항상 아래로 내려오도록 함) */}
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

            <Grid size={12} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1 }}>
              {isLinked && (
                <Button variant='outlined' color='secondary' onClick={handleUnlink} sx={{ whiteSpace: 'nowrap' }}>
                  연동 해지
                </Button>
              )}
              {status === 'pending' && (
                <Button
                  variant='outlined'
                  color='secondary'
                  onClick={handleCancelRequest}
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  요청 취소
                </Button>
              )}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
          <Button variant='tonal' color='secondary' onClick={onClose} disabled={isSubmitting}>
            취소
          </Button>
          <Button
            type='submit'
            variant='contained'
            color='primary'
            form='message-form'
            disabled={!isSubmitEnabled() || isSubmitting}
          >
            {isLinked ? '확인' : '연동'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* 확인/취소 알림들 */}
      <AlertTwc
        title='문자 메시지 연동을 해지하겠습니까?'
        message='입력된 모든 정보가 초기화됩니다.'
        isOpen={confirmUnlinkDialogOpen}
        useCancel={true}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleConfirmUnlinkDialogClose}
      />

      <AlertTwc
        message='문자 메시지 연동이 해지되었습니다.'
        isOpen={successUnlinkDialogOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleSuccessUnlinkDialogClose}
      />

      <AlertTwc
        message='문자 메시지 승인 요청을 취소하시겠습니까?'
        isOpen={confirmCancelRequestDialogOpen}
        useCancel={true}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleConfirmCancelDialogClose}
      />

      <AlertTwc
        title='문자 메시지 서비스 사용 신청이 접수되었습니다.'
        message={CONFIRM_LINK_DIALOG_MESSAGE}
        isOpen={confirmLinkDialogOpen}
        callbackAlertEvent={handleConfirmLinkDialogClose}
      />
    </>
  )
}

export default MessageDialog
