'use client'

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

// Custom Components
import CustomDialogTitle from '../../../BaseDialog/CustomDialogTitle'
import PasswordField from '@/app/(blank-layout-pages)/(auth)/_components/shared/PasswordField'

// Utils & Components
import { AlertTwc } from '@/components/AlertTwc'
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
    handleSubmit,
    reset,
    formState: { errors, isDirty, isValid }
  } = useForm({
    defaultValues: defaultValues,
    mode: 'onChange', // onChange 시 유효성 검사
    resolver: yupResolver(changePasswordSchema) // yup 스키마 적용
  })

  const onSubmit = async data => {
    showAlert({
      title: '',
      message: '변경된 정보는 재로그인 시 반영됩니다.',
      process: ''
    })
    setAlertOpen(true)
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
        <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)}>
          <CustomDialogTitle title='비밀번호 변경' subtitle='비밀번호를 변경할 수 있습니다' />

          <DialogContent>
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
                      onChange={onChange}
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
                      onChange={onChange}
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
                      placeholder='비밀번호를 확인하세요.'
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
          </DialogContent>

          <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
            <Button
              type='button'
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
            <Button type='submit' variant='contained' color='primary' disabled={!isDirty || !isValid}>
              저장
            </Button>
          </DialogActions>
        </form>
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
