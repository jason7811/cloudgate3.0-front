'use client'

import { useState } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Fade from '@mui/material/Fade'
import DialogActions from '@mui/material/DialogActions'

// Third Party Imports
import { yupResolver } from '@hookform/resolvers/yup'
import { Controller, useForm } from 'react-hook-form'

// Redux Imports
import { useSelector } from 'react-redux'

// Secure Local Storage
import secureLocalStorage from 'react-secure-storage'

// Custom Components
import CustomDialogTitle from './CustomDialogTitle'
import PasswordField from '@/app/(blank-layout-pages)/(auth)/_components/shared/PasswordField'

// Utils & Components
import api from '@/api'
import { AlertTwc } from '@/components/AlertTwc'
import CustomTextField from '@/@core/components/mui/TextField'
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'
import { useAlert } from '@/components/AlertTwc'
import { Typography } from '@mui/material'

const changePasswordSchema = VALIDATION_SCHEMAS.changePassword

/**
 * 비밀번호 변경 다이얼로그 컴포넌트
 * 1. 현재 비밀번호 확인
 * 2. 새 비밀번호 입력
 * 3. 새 비밀번호 확인 (일치 여부 검증)
 * 4. api 호출하여 비밀번호 변경
 * 5. 서버 에러 처리
 */
const ChangePasswordDialog = ({ isOpen, callbackClose }) => {
  const profile = useSelector(state => state.userInfo.info)

  const { open, handleClose, close } = useAlert(null, {
    isOpen,
    callbackEvent: callbackClose
  })
  const { showAlert, setAlertOpen, alertMessage, alertOpen } = useAlert()

  const defaultValues = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }

  // React Hook Form 설정
  const {
    control,
    setError,
    handleSubmit,
    reset,
    trigger,
    formState: { errors, isDirty, isValid }
  } = useForm({
    defaultValues: defaultValues,
    mode: 'onChange', // onChange 시 유효성 검사
    resolver: yupResolver(changePasswordSchema) // yup 스키마 적용
  })

  const onSubmit = async data => {
    const payload = {
      email: profile.email,
      password: data.currentPassword,
      new_password: data.newPassword
    }

    try {
      await api.user().changePassWord(payload)
      showAlert({
        title: '비밀번호 변경 완료',
        message: '변경된 정보는 재 로그인 시 반영됩니다.',
        process: ''
      })
      setAlertOpen(true)
    } catch (error) {
      handleError(error)
    }
  }

  // 서버 에러 처리
  const handleError = error => {
    if (error.response) {
      const code = error.response.data?.code

      // 현재 비밀번호가 일치하지 않는 경우
      if (code === 4009 || code === 4024) {
        setError('currentPassword', {
          type: 'server',
          message: '현재 비밀번호가 일치하지 않습니다.'
        })
      } else {
        showAlert({
          title: '시스템 오류 안내',
          message: `알 수 없는 오류가 발생했습니다.\n오류 코드: ${code ? `ERR-${code}` : '알 수 없는 오류'}\n문제가 지속되면 고객센터에 문의해 주세요.`,
          process: 'error'
        })
        setAlertOpen(true)
      }
    }
  }

  const handleCancel = () => {
    reset(defaultValues)
    close()
  }

  const handleAlertClose = () => {
    setAlertOpen(false)

    if (alertMessage.process === 'sessionExpired') {
      secureLocalStorage.clear()
      window.location.href = '/login'
    }

    if (alertMessage.process !== 'error') {
      close('ok')
    }
  }

  // 현재 암호 or 새 암호 변경 시 상대 필드 유효성 검사 트리거
  const handleFieldChange = fieldName => {
    trigger(fieldName)
  }

  return (
    <>
      <Dialog maxWidth='sm' fullWidth open={open} onClose={handleClose} disableEnforceFocus TransitionComponent={Fade}>
        <CustomDialogTitle title='비밀번호 변경' subtitle='비밀번호를 변경할 수 있습니다' />

        <DialogContent>
          <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={4} sx={{ px: '20px', display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* 현재 비밀번호 */}
              <Grid size={12} sx={{ mb: 3 }}>
                <Controller
                  name='currentPassword'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <PasswordField
                      value={value}
                      onChange={e => {
                        onChange(e)
                        handleFieldChange('newPassword')
                      }}
                      label='현재 비밀번호'
                      placeholder='현재 비밀번호를 입력하세요.'
                      error={Boolean(errors.currentPassword)}
                      {...(errors.currentPassword && { helperText: errors.currentPassword.message })}
                    />
                  )}
                />
              </Grid>
              {/* 새 비밀번호 */}
              <Grid size={12} sx={{ mb: 3 }}>
                <Controller
                  name='newPassword'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <PasswordField
                      value={value}
                      onChange={e => {
                        onChange(e)
                        handleFieldChange('currentPassword')
                      }}
                      label='새 비밀번호'
                      placeholder='새 비밀번호를 입력하세요.'
                      error={Boolean(errors.newPassword)}
                      {...(errors.newPassword && { helperText: errors.newPassword.message })}
                    />
                  )}
                />
              </Grid>
              {/* 새 비밀번호 확인 */}
              <Grid size={12} sx={{ mb: 3 }}>
                <Controller
                  name='confirmPassword'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <PasswordField
                      value={value}
                      onChange={onChange}
                      label='새 비밀번호 확인'
                      placeholder='새 비밀번호를 한번 더 입력하세요.'
                      error={Boolean(errors.confirmPassword)}
                      {...(errors.confirmPassword && { helperText: errors.confirmPassword.message })}
                    />
                  )}
                />
              </Grid>
              <Typography variant='body2' color='text.secondary'>
                마지막 비밀번호 변경 41일 전 (2020.20.20)
              </Typography>
            </Grid>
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
        title={alertMessage.title}
        message={alertMessage.message}
        isOpen={alertOpen}
        callbackAlertEvent={handleAlertClose}
      />
    </>
  )
}

export default ChangePasswordDialog
