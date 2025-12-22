import { useCallback } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'
import DialogActions from '@mui/material/DialogActions'
import Fade from '@mui/material/Fade'
import CustomDialogTitle from '../../../dialog/BaseDialog/CustomDialogTitle'
import { useAlert } from '@/components/dialog/AlertTwc'
import CustomTextField from '@core/components/mui/TextField'
import { Controller, useForm } from 'react-hook-form'
import themeConfig from '@configs/themeConfig'
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'
import { yupResolver } from '@hookform/resolvers/yup'

const AddNewBrandDialog = ({ isOpen, callbackClose }) => {
  const defaultValues = {
    contentName: ''
  }

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isValid }
  } = useForm({
    defaultValues,
    mode: 'onChange',
    resolver: yupResolver(VALIDATION_SCHEMAS.contentName)
  })

  const { open, handleClose: originalHandleClose } = useAlert(null, {
    isOpen,
    callbackEvent: callbackClose
  })

  // Dialog 닫을 때 폼 초기화
  const handleClose = useCallback(
    (event, reason) => {
      reset(defaultValues)
      originalHandleClose(event, reason)
    },
    [reset, defaultValues, originalHandleClose]
  )

  return (
    <>
      <Dialog
        maxWidth='sm' // 650px
        fullWidth
        open={open}
        onClose={handleClose}
        TransitionComponent={Fade}
      >
        <CustomDialogTitle
          title={`${themeConfig.brandLabel} 생성`}
          subtitle={`상담을 진행할 ${themeConfig.brandLabel}를 생성합니다.`}
        />

        <DialogContent>
          <Grid container spacing={4} sx={{ px: '20px', display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* 브랜드 이름 */}
            <Grid size={12}>
              <Controller
                name='contentName'
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    labelText={`${themeConfig.brandLabel}명`}
                    required
                    fullWidth
                    placeholder={`${themeConfig.brandLabel}명을 입력하세요.`}
                    error={Boolean(errors.contentName)}
                    {...(errors.contentName && { helperText: errors.contentName.message })}
                  />
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
          <Button type='button' variant='tonal' color='secondary' onClick={() => handleClose()}>
            취소
          </Button>
          <Button variant='contained' color='primary' onClick={() => handleClose()}>
            생성
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default AddNewBrandDialog
