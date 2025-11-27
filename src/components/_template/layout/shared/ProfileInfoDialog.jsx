'use client'

import { useState, useCallback, useMemo } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'
import Fade from '@mui/material/Fade'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Divider from '@mui/material/Divider'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

// Third Party Imports
import { yupResolver } from '@hookform/resolvers/yup'
import { Controller, useForm } from 'react-hook-form'

// Store & Actions Imports
import { useDispatch, useSelector } from 'react-redux'
import { useAlert } from '@/components/AlertTwc'

// Utils & Components
import { AlertTwc } from '@/components/AlertTwc'
import CustomTextField from '@/@core/components/mui/TextField'
import CustomDialogTitle from '../../../BaseDialog/CustomDialogTitle'
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'

const profileInfoSchema = VALIDATION_SCHEMAS.profile

/**
 * 이메일 변경 관련 상태 초기값
 */
const initialEmailState = {
  isEditable: false,
  showVerificationButton: false,
  showVerificationInput: false,
  isVerificationSent: false
}

/**
 * 이메일 섹션 컴포넌트
 */
const EmailSection = ({
  control,
  errors,
  emailValue,
  emailState,
  onEmailStateChange,
  onSendVerification,
  onVerifyCode
}) => {
  const { isEditable, showVerificationButton, showVerificationInput, isVerificationSent } = emailState

  return (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      <Grid size={12}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* 이메일 입력 필드 및 버튼 */}
          <Box sx={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <Controller
              name='email'
              control={control}
              rules={{ required: true }}
              render={({ field: { value, onChange } }) => (
                <CustomTextField
                  fullWidth
                  value={value}
                  onChange={onChange}
                  labelText='이메일'
                  required
                  placeholder='이메일을 입력하세요.'
                  disabled={!isEditable}
                  error={Boolean(errors.email)}
                  {...(errors.email && { helperText: errors.email.message })}
                />
              )}
            />
            <Button
              variant='outlined'
              color='secondary'
              disabled={isEditable && (Boolean(errors.email) || !emailValue)}
              sx={{
                whiteSpace: 'nowrap',
                px: 6,
                mb: errors.email ? '20px' : 0,
                alignSelf: 'flex-end'
              }}
              onClick={onEmailStateChange}
            >
              {isEditable ? '중복 체크' : '메일 변경'}
            </Button>
          </Box>

          {/* 이메일 변경 안내 메시지 */}
          {isEditable && !showVerificationButton && (
            <Typography variant='body2' color='error.main'>
              이메일 변경 시 인증이 필요합니다.
            </Typography>
          )}

          {/* 인증 보내기 섹션 */}
          {showVerificationButton && (
            <>
              <Typography variant='body2' color='text.secondary'>
                서비스 보안 관리를 위한 이메일 수집, 이용에 동의하십니까?
                <br />
                수집한 개인 정보는 인증 완료시까지 보관합니다.
              </Typography>
              <Button
                variant='tonal'
                color='primary'
                size='small'
                disabled={isVerificationSent}
                sx={{ alignSelf: 'flex-start' }}
                onClick={onSendVerification}
              >
                인증 보내기
              </Button>
            </>
          )}

          {/* 인증번호 입력 필드 */}
          {showVerificationInput && (
            <Box sx={{ display: 'flex', gap: '10px' }}>
              <Controller
                name='verificationCode'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <CustomTextField
                    fullWidth
                    value={value}
                    onChange={onChange}
                    labelText='이메일 인증번호'
                    placeholder='인증번호를 입력하세요.'
                    required
                    error={Boolean(errors.verificationCode)}
                    {...(errors.verificationCode && { helperText: errors.verificationCode.message })}
                  />
                )}
              />
              <Button
                variant='outlined'
                color='primary'
                sx={{ alignSelf: 'flex-end', whiteSpace: 'nowrap' }}
                onClick={onVerifyCode}
              >
                인증
              </Button>
            </Box>
          )}
        </Box>
      </Grid>
    </Grid>
  )
}

/**
 ** 프로필 정보 수정 다이얼로그 컴포넌트
 */
const ProfileInfoDialog = ({ isOpen, callbackClose }) => {
  const dispatch = useDispatch()
  const profile = useSelector(state => state.userInfo.info)

  // 이메일 변경 관련 상태 (하나의 객체로 통합)
  const [emailState, setEmailState] = useState(initialEmailState)

  // Alert 관련 훅
  const { showAlert, alertOpen, setAlertOpen, alertMessage } = useAlert()
  const { open, handleClose: originalHandleClose } = useAlert(null, {
    isOpen,
    callbackEvent: callbackClose
  })

  // 폼 기본값 (메모이제이션)
  const defaultValues = useMemo(
    () => ({
      name: profile?.user_name || '',
      loginId: profile?.loginId || '',
      phone: profile?.phone || '',
      email: profile?.email || '',
      checkbox: false,
      verificationCode: ''
    }),
    [profile]
  )

  // React Hook Form 설정
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty, isValid }
  } = useForm({
    defaultValues,
    mode: 'onChange',
    resolver: yupResolver(profileInfoSchema)
  })

  const emailValue = watch('email')

  // 모달 닫을 때 상태 및 폼 초기화 (공통 로직)
  const resetDialogState = useCallback(() => {
    setEmailState(initialEmailState)
    reset(defaultValues)
  }, [reset, defaultValues])

  // MUI Dialog의 onClose 핸들러
  const handleClose = useCallback(
    (event, reason) => {
      resetDialogState()
      originalHandleClose(event, reason)
    },
    [resetDialogState, originalHandleClose]
  )

  // 이메일 변경 버튼 핸들러
  const handleEmailChange = useCallback(() => {
    if (!emailState.isEditable) {
      // 메일변경 버튼 클릭: 이메일 필드 활성화 및 인증 관련 상태 초기화
      setEmailState({
        ...initialEmailState,
        isEditable: true
      })
      setValue('email', '')
    } else {
      // 중복 체크 버튼 클릭 시: 이메일 중복 체크 후 인증 보내기 버튼 표시
      // TODO: 실제 이메일 중복 체크 API 호출
      console.log('이메일 중복 체크')

      // 중복 체크 성공 시 Alert 표시
      showAlert({
        message: '사용 가능한 이메일입니다.',
        process: ''
      })
      setAlertOpen(true)

      setEmailState(prev => ({
        ...prev,
        isEditable: false,
        showVerificationButton: true
      }))
    }
  }, [emailState.isEditable, setValue, showAlert, setAlertOpen])

  // 인증 보내기 핸들러
  const handleSendVerification = useCallback(() => {
    // TODO: 실제 인증번호 전송 API 호출
    console.log('인증번호 전송')
    setEmailState(prev => ({
      ...prev,
      showVerificationInput: true,
      isVerificationSent: true
    }))
  }, [])

  // 인증번호 검증 핸들러
  const handleVerifyCode = useCallback(() => {
    // TODO: 실제 인증번호 검증 API 호출
    console.log('인증번호 검증')
    // 검증 성공 시 처리 로직
  }, [])

  // 폼 제출 핸들러
  const onSubmit = useCallback(
    data => {
      // TODO: 실제 프로필 정보 변경 API 호출
      console.log('프로필 정보 변경')
    },
    [profile, dispatch, showAlert, setAlertOpen]
  )

  return (
    <>
      <Dialog maxWidth='sm' fullWidth open={open} onClose={handleClose} disableEnforceFocus TransitionComponent={Fade}>
        <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)}>
          <CustomDialogTitle title='프로필 설정' subtitle='나의 프로필 설정이 가능합니다' />

          <DialogContent>
            <Box sx={{ px: '20px', display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* 이름 | 아이디 */}
              <Grid container spacing={6} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='name'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange } }) => (
                      <CustomTextField
                        fullWidth
                        value={value}
                        onChange={onChange}
                        labelText='이름'
                        placeholder='이름을 입력하세요.'
                        required
                        error={Boolean(errors.name)}
                        {...(errors.name && { helperText: errors.name.message })}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='loginId'
                    control={control}
                    render={({ field: { value } }) => (
                      <CustomTextField
                        fullWidth
                        value={value}
                        label='아이디'
                        disabled
                        InputProps={{
                          readOnly: true
                        }}
                      />
                    )}
                  />
                </Grid>
              </Grid>

              {/* 휴대폰 번호 */}
              <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid size={12}>
                  <Controller
                    name='phone'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange } }) => (
                      <CustomTextField
                        fullWidth
                        value={value}
                        onChange={onChange}
                        labelText='휴대폰 번호'
                        placeholder='휴대폰 번호를 입력하세요.'
                        required
                        error={Boolean(errors.phone)}
                        {...(errors.phone && { helperText: errors.phone.message })}
                      />
                    )}
                  />
                </Grid>
              </Grid>

              {/* 이메일 섹션 */}
              <EmailSection
                control={control}
                errors={errors}
                emailValue={emailValue}
                emailState={emailState}
                onEmailStateChange={handleEmailChange}
                onSendVerification={handleSendVerification}
                onVerifyCode={handleVerifyCode}
              />

              {/* Divider */}
              <Divider sx={{ my: 3 }} />

              {/* 마케팅 동의 체크박스 */}
              <Box>
                <Controller
                  name='checkbox'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <FormControlLabel
                      control={<Checkbox checked={value} onChange={e => onChange(e.target.checked)} />}
                      label='마케팅 활용 동의 및 광고 수신 동의(선택)'
                    />
                  )}
                />
              </Box>
            </Box>
          </DialogContent>

          <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
            <Button
              type='button'
              variant='contained'
              color='secondary'
              onClick={handleClose}
              sx={{
                backgroundColor: 'var(--mui-palette-secondary-lightOpacity)',
                color: 'var(--mui-palette-secondary-main)'
              }}
            >
              취소
            </Button>
            <Button type='submit' variant='contained' color='primary' disabled={!isDirty || !isValid}>
              저장
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Alert (프로필 변경 완료 / 이메일 중복 체크 등) */}
      <AlertTwc
        title={alertMessage.title || ''}
        message={alertMessage.message || ''}
        isOpen={alertOpen}
        callbackAlertEvent={() => setAlertOpen(false)}
      />
    </>
  )
}

export default ProfileInfoDialog
