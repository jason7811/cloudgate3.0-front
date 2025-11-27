'use client'

import { useState } from 'react'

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
import { userInfo } from '@/store/userInfoSlice'
import { useAlert } from '@/components/AlertTwc'

// Utils & Components
import api from '@/api'
import { AlertTwc } from '@/components/AlertTwc'
import CustomTextField from '@/@core/components/mui/TextField'
import CustomDialogTitle from './CustomDialogTitle'

import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'

const profileInfoSchema = VALIDATION_SCHEMAS.profile

/**
 * 프로필 정보 수정 다이얼로그 컴포넌트
 * 1. Redux에서 현재 사용자 정보 가져오기
 * 2. React Hook Form으로 폼 관리
 * 3. api 호출하여 프로필 업데이트
 * 4. 성공 시 알림 표시
 */
const ProfileInfoDialog = ({ isOpen, callbackClose }) => {
  const dispatch = useDispatch()
  const profile = useSelector(state => state.userInfo.info)

  // 이메일 변경 관련 상태
  const [showVerificationButton, setShowVerificationButton] = useState(false)
  const [showVerificationInput, setShowVerificationInput] = useState(false)

  const { showAlert, alertOpen, setAlertOpen } = useAlert()
  const { open, handleClose, close } = useAlert(null, {
    isOpen,
    callbackEvent: callbackClose
  })

  // 이메일 변경 확인 alert
  const {
    showAlert: showEmailChangeAlert,
    alertOpen: emailChangeAlertOpen,
    setAlertOpen: setEmailChangeAlertOpen,
    alertMessage: emailChangeAlertMessage
  } = useAlert()

  const defaultValues = {
    name: profile.user_name || '',
    loginId: profile.loginId || '',
    phone: profile.phone || '',
    email: profile.email || '',
    checkbox: false,
    verificationCode: ''
  }

  // React Hook Form 설정
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty, isValid }
  } = useForm({
    defaultValues: defaultValues,
    mode: 'onChange', // onChange 시 유효성 검사
    resolver: yupResolver(profileInfoSchema) // yup 스키마 적용
  })

  // 이메일 값 감시
  const emailValue = watch('email')

  const handleEmailChange = () => {
    // 확인 alert 띄우기
    showEmailChangeAlert({
      title: '이메일 변경',
      message: '이메일을 변경하시겠습니까?',
      process: ''
    })
    setEmailChangeAlertOpen(true)
  }

  const handleEmailChangeAlertConfirm = buttonName => {
    setEmailChangeAlertOpen(false)
    // 확인을 누르면 인증 보내기 버튼 표시
    if (buttonName === 'ok') {
      setShowVerificationButton(true)
    }
  }

  const handleSendVerification = () => {
    // 인증 보내기 버튼 클릭 시 인증번호 입력 필드 표시
    setShowVerificationInput(true)
    // TODO: 실제 인증번호 전송 API 호출
    console.log('인증번호 전송')
  }

  const onSubmit = data => {
    api
      .user()
      .changeProfile({ user_name: data.name, phone: data.phone })
      .then(res => {
        // Redux 스토어에 사용자 정보 업데이트
        const userData = {
          ...profile,
          user_name: res.data.detail.user_name,
          phone: res.data.detail.phone
        }
        dispatch(userInfo(userData))
        showAlert()
        setAlertOpen(true)
      })
      .catch(err => {
        console.log(err)
      })
  }

  const handleCancel = () => {
    reset(defaultValues)
    close()
  }

  const handleAlertClose = () => {
    setAlertOpen(false)
    close('ok')
  }

  return (
    <>
      <Dialog maxWidth='sm' fullWidth open={open} onClose={handleClose} disableEnforceFocus TransitionComponent={Fade}>
        <CustomDialogTitle title='프로필 설정' subtitle='나의 프로필 설정이 가능합니다' />

        <DialogContent>
          <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)}>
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

              {/* 이메일 | 메일변경버튼 */}
              <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid size={12}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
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
                            error={Boolean(errors.email)}
                            {...(errors.email && { helperText: errors.email.message })}
                          />
                        )}
                      />

                      <Button
                        variant='outlined'
                        color='secondary'
                        disabled={Boolean(errors.email) || !emailValue}
                        sx={{
                          whiteSpace: 'nowrap',
                          px: 6,
                          mb: errors.email ? '20px' : 0,
                          alignSelf: 'flex-end'
                        }}
                        onClick={handleEmailChange}
                      >
                        메일변경
                      </Button>
                    </Box>
                    {/* 인증 보내기 버튼 */}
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
                          sx={{ alignSelf: 'flex-start' }}
                          onClick={handleSendVerification}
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
                          onClick={handleSendVerification}
                        >
                          인증
                        </Button>
                      </Box>
                    )}
                  </Box>
                </Grid>
              </Grid>

              {/* Divider */}
              <Divider sx={{ my: 3 }} />

              {/* Checkbox */}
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
          </form>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
          <Button
            variant='contained'
            color='secondary'
            onClick={handleCancel}
            sx={{
              backgroundColor: 'var(--mui-palette-secondary-lightOpacity)',
              color: 'var(--mui-palette-secondary-main)'
            }}
          >
            취소
          </Button>
          <Button
            type='submit'
            variant='contained'
            color='primary'
            disabled={!isDirty || !isValid}
            onClick={handleSubmit(onSubmit)}
          >
            저장
          </Button>
        </DialogActions>
      </Dialog>

      <AlertTwc
        title='프로필 변경 완료'
        message='프로필이 변경되었습니다.'
        isOpen={alertOpen}
        callbackAlertEvent={handleAlertClose}
      />

      {/* 이메일 변경 확인 Alert */}
      <AlertTwc
        title={emailChangeAlertMessage.title || '이메일 변경'}
        message={emailChangeAlertMessage.message || '이메일을 변경하시겠습니까?'}
        isOpen={emailChangeAlertOpen}
        callbackAlertEvent={handleEmailChangeAlertConfirm}
      />
    </>
  )
}

export default ProfileInfoDialog
