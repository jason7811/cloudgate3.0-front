'use client'

// React Imports
import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Fade from '@mui/material/Fade'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import InputAdornment from '@mui/material/InputAdornment'

// Custom Components Imports
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import CustomTextField from '@/@core/components/mui/TextField'
import InfoBox from '@/@brand/components/InfoBox'
import { AlertTwc } from '@/components/dialog/AlertTwc'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'

// Constants Imports
import { KAKAO_ALARM_DIALOG_TITLE, KAKAO_ALARM_SUCCESS_SUBTITLE, KAKAO_ALARM_DIALOG_INFO } from './const'

// Validation Imports
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'

const KakaoAlarmDialog = ({ isOpen, onClose, status, isLinked, channel }) => {
  // 연동 완료 상태이거나 반려 상태일 때는 channel에서 초기값 가져오기
  const getInitialSearchId = () => {
    if (isLinked && channel?.kakaoAlarmChannelId) return channel.kakaoAlarmChannelId
    if (status === 'rejected' && channel?.kakaoAlarmChannelId) return channel.kakaoAlarmChannelId
    return ''
  }

  const getInitialPhoneNumber = () => {
    if (isLinked && channel?.kakaoAlarmChannelPhoneNumber) return channel.kakaoAlarmChannelPhoneNumber
    if (status === 'rejected' && channel?.kakaoAlarmChannelPhoneNumber) return channel.kakaoAlarmChannelPhoneNumber
    return ''
  }

  // 알림창 상태 관리
  const [isUnlinkConfirmAlertOpen, setIsUnlinkConfirmAlertOpen] = useState(false)
  const [isUnlinkSuccessAlertOpen, setIsUnlinkSuccessAlertOpen] = useState(false)
  const [isLinkSuccessAlertOpen, setIsLinkSuccessAlertOpen] = useState(false)

  // react-hook-form 설정
  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isValid }
  } = useForm({
    defaultValues: {
      kakaoAlarmChannelId: '',
      kakaoAlarmChannelPhoneNumber: ''
    },
    mode: 'onChange',
    resolver: yupResolver(VALIDATION_SCHEMAS.kakaoAlarm)
  })

  // channel이 변경되면 초기값 업데이트
  useEffect(() => {
    if (isOpen) {
      reset({
        kakaoAlarmChannelId: getInitialSearchId(),
        kakaoAlarmChannelPhoneNumber: getInitialPhoneNumber()
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, channel, isLinked, status, reset])

  // 입력 가능 여부: 연동 완료 상태가 아니면 입력 가능
  const isInputDisabled = isLinked

  // 반려 상태인지 확인
  const isRejected = status === 'rejected'

  // 연동 버튼 활성화 여부
  const isSubmitEnabled = () => {
    if (isLinked) return true // 연동 완료 상태에서는 항상 활성화
    return isValid
  }

  const getStatusText = () => {
    if (isLinked) return '연동 완료'
    if (status === 'pending') return '연동 요청 중'
    if (status === 'rejected') return '반려 (사유: 채널 ID를 잘못 입력 하셨습니다. 수정 후 재신청 해주세요.)'
    return '연동 전'
  }

  const onSubmit = data => {
    console.log('연동 요청:', data)
    // 연동 신청 완료 알림창 먼저 표시
    setIsLinkSuccessAlertOpen(true)
  }

  const handleUnlink = () => {
    // 첫 번째 알림창 열기
    setIsUnlinkConfirmAlertOpen(true)
  }

  // 첫 번째 알림창 콜백 (확인/취소)
  const handleUnlinkConfirmAlert = buttonName => {
    setIsUnlinkConfirmAlertOpen(false)
    if (buttonName === 'ok') {
      // 확인 버튼 클릭 시 두 번째 알림창 열기
      setIsUnlinkSuccessAlertOpen(true)
    }
  }

  // 두 번째 알림창 콜백 (확인)
  const handleUnlinkSuccessAlert = () => {
    setIsUnlinkSuccessAlertOpen(false)
    // TODO: 연동 해지 API 호출
    const formData = getValues()
    console.log('연동 해지:', formData)
    onClose()
  }

  // 연동 신청 완료 알림창 콜백 (확인)
  const handleLinkSuccessAlertConfirm = () => {
    setIsLinkSuccessAlertOpen(false)
    onClose()
  }

  return (
    <Dialog maxWidth='sm' fullWidth open={isOpen} onClose={onClose} TransitionComponent={Fade}>
      <CustomDialogTitle title={KAKAO_ALARM_DIALOG_TITLE} subtitle={KAKAO_ALARM_SUCCESS_SUBTITLE} />
      <DialogContent sx={{ px: 11, py: 6 }}>
        <Grid container spacing={4} component='form' id='kakao-alarm-form' onSubmit={handleSubmit(onSubmit)}>
          {/* 검색용 아이디 */}
          <Grid size={12}>
            <Controller
              name='kakaoAlarmChannelId'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  required
                  labelText='검색용 아이디'
                  placeholder='검색 아이디 앞에 @을 꼭 입력해주세요. 예시: @클라우드게이트'
                  value={field.value || ''}
                  error={Boolean(errors.kakaoAlarmChannelId)}
                  helperText={errors.kakaoAlarmChannelId?.message || ''}
                  InputProps={{
                    readOnly: isInputDisabled
                  }}
                />
              )}
            />
          </Grid>

          {/* 발송 실패 시 대체 문자번호 */}
          <Grid size={12}>
            <Controller
              name='kakaoAlarmChannelPhoneNumber'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  required
                  labelText='발송 실패 시 대체 문자번호'
                  placeholder='-없이 번호만 입력하세요.'
                  value={field.value || ''}
                  error={Boolean(errors.kakaoAlarmChannelPhoneNumber)}
                  helperText={errors.kakaoAlarmChannelPhoneNumber?.message || ''}
                  InputProps={{
                    readOnly: isInputDisabled,
                    startAdornment: (
                      <InputAdornment position='start'>
                        <InfoTooltip content='발송 실패 시 대체 문자번호' />
                      </InputAdornment>
                    )
                  }}
                />
              )}
            />
          </Grid>

          {/* 연동 상태 */}
          <Grid size={12}>
            <Grid container spacing={2} alignItems='flex-end'>
              <Grid size='grow'>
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
              {isLinked && (
                <Grid size='auto'>
                  <Button variant='outlined' color='secondary' onClick={handleUnlink}>
                    연동 해지
                  </Button>
                </Grid>
              )}
            </Grid>
          </Grid>

          {/* 안내 텍스트 */}
          <Grid size={12}>
            <InfoBox content={KAKAO_ALARM_DIALOG_INFO} width='full' />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
        <Button variant='tonal' color='secondary' onClick={onClose}>
          취소
        </Button>
        <Button type='submit' variant='contained' color='primary' form='kakao-alarm-form' disabled={!isSubmitEnabled()}>
          {isLinked ? '확인' : '연동'}
        </Button>
      </DialogActions>

      {/* 연동 해지 확인 알림창 */}
      <AlertTwc
        title='카카오톡 알림톡 연동을 해지하겠습니까?'
        message='입력된 모든 정보가 초기화됩니다.'
        isOpen={isUnlinkConfirmAlertOpen}
        useCancel={true}
        callbackAlertEvent={handleUnlinkConfirmAlert}
      />

      {/* 연동 해지 완료 알림창 */}
      <AlertTwc
        message='카카오톡 알림톡 연동이 해지되었습니다.'
        isOpen={isUnlinkSuccessAlertOpen}
        useCancel={false}
        callbackAlertEvent={handleUnlinkSuccessAlert}
      />

      {/* 연동 신청 완료 알림창 */}
      <AlertTwc
        title='연동 신청이 접수되었습니다.'
        message='채널 정보 확인 후 빠른 시일 이내로 신청 결과를 문자 또는 이메일을 통해 안내해드립니다.'
        isOpen={isLinkSuccessAlertOpen}
        useCancel={false}
        callbackAlertEvent={handleLinkSuccessAlertConfirm}
      />
    </Dialog>
  )
}

export default KakaoAlarmDialog
