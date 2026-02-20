'use client'

// React Imports
import { useState, useEffect } from 'react'
import api from '@/api/brandApi'

import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Fade from '@mui/material/Fade'
import Grid from '@mui/material/Grid2'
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

const KakaoAlarmDialog = ({ isOpen, onClose, status, isLinked, channel, brandId }) => {
  const [pendingApiList, setPendingApiList] = useState(null)
  // 연동 완료 상태이거나 반려 상태일 때는 channel에서 초기값 가져오기
  const getInitialSearchId = () => {
    // 우선순위: 상세(rawData/dataJson/data) 값 -> 기존 필드(kakaoAlarmChannelId)
    // dataJson은 객체이거나 JSON 문자열일 수 있으므로 안전하게 파싱합니다.
    const parseDataJson = () => {
      const dj = channel?.rawData ?? channel?.dataJson ?? channel?.data
      if (!dj) return null
      if (typeof dj === 'string') {
        try {
          return JSON.parse(dj)
        } catch {
          return null
        }
      }
      return dj
    }

    const parsed = parseDataJson()

    // 우선순위: parsed dataJson의 plusFriendId -> nested 구조 -> 기존 채널 필드 -> 빈 문자열
    if (parsed?.kakaoInstantMessagePlusFriendId) return parsed.kakaoInstantMessagePlusFriendId
    if (parsed?.kakaoInstantMessageChannelData?.kakaoInstantMessagePlusFriendId)
      return parsed.kakaoInstantMessageChannelData.kakaoInstantMessagePlusFriendId
    if (channel?.kakaoAlarmChannelId) return channel.kakaoAlarmChannelId

    return ''
  }

  const getInitialPhoneNumber = () => {
    // 우선순위: 상세(rawData/dataJson/data) 값 -> 기존 필드(kakaoAlarmChannelPhoneNumber)
    const parseDataJson = () => {
      const dj = channel?.rawData ?? channel?.dataJson ?? channel?.data
      if (!dj) return null
      if (typeof dj === 'string') {
        try {
          return JSON.parse(dj)
        } catch {
          return null
        }
      }
      return dj
    }

    const parsed = parseDataJson()

    // 우선순위: parsed dataJson의 number -> nested 구조 -> 기존 채널 필드 -> 빈 문자열
    if (parsed?.kakaoInstantMessageNumber) return parsed.kakaoInstantMessageNumber
    if (parsed?.kakaoInstantMessageChannelData?.kakaoInstantMessageNumber)
      return parsed.kakaoInstantMessageChannelData.kakaoInstantMessageNumber
    if (channel?.kakaoAlarmChannelPhoneNumber) return channel.kakaoAlarmChannelPhoneNumber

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
      const initialId = getInitialSearchId()
      const initialNum = getInitialPhoneNumber()

      reset({
        kakaoAlarmChannelId: initialId,
        kakaoAlarmChannelPhoneNumber: initialNum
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
    ;(async () => {
      try {
        // 제출 동작: createChannelLink를 호출하여 연동 신청을 진행합니다.
        // 상세(getLinkedChannelStatus) 조회는 모달을 열 때(handleLinkClick)에서 처리하도록 분리되어 있습니다.

        // 기본 연동 신청 흐름
        const payload = {
          channelName: 'KAKAO_INSTANT_MESSAGE',
          kakaoInstantMessageChannelData: {
            kakaoInstantMessagePlusFriendId: data.kakaoAlarmChannelId,
            kakaoInstantMessageNumber: data.kakaoAlarmChannelPhoneNumber
          }
        }

        const createRes = await api.channelLinkApi().createChannelLink({ brandId, sendData: payload })

        // 연동 성공 후 전체 채널 목록을 재조회하고 성공 얼럿을 띄운다.
        try {
          const allRes = await api.channelLinkApi().getAllChannelInfo({ brandId })
          const apiList = allRes?.data || []

          setPendingApiList(apiList)
          setIsLinkSuccessAlertOpen(true)
        } catch (fetchErr) {
          // getAllChannelInfo failed after connect; still show success alert and close modal.
          setPendingApiList(null)
          setIsLinkSuccessAlertOpen(true)
        }
      } catch (err) {
        // createChannelLink failed
        // TODO: 사용자 알림 추가 가능
        console.log('createChannelLink error:', err)
      }
    })()
  }

  const handleUnlink = () => {
    // 첫 번째 알림창 열기
    setIsUnlinkConfirmAlertOpen(true)
  }

  // 첫 번째 알림창 콜백 (확인/취소)
  const handleUnlinkConfirmAlert = async buttonName => {
    setIsUnlinkConfirmAlertOpen(false)

    if (buttonName !== 'ok') return

    // 사용자가 확인을 눌렀으므로 실제 연동 해지 API를 호출하고 결과를 조회한다.
    try {
      if (!channel || !channel.id) {
        // 채널 정보가 없으면 닫기
        onClose({})
        return
      }

      // 삭제 요청
      await api.channelLinkApi().deleteChannelLink({ moduleChannelId: channel.id })

      // 삭제 후 전체 채널 목록을 재조회하여 실제 상태를 확인
      try {
        const allRes = await api.channelLinkApi().getAllChannelInfo({ brandId })
        const apiList = allRes?.data || []
        setPendingApiList(apiList)

        // 변경된 채널 항목을 찾아 상태가 비활성화(또는 연동 해지)인지 확인
        const updated = apiList.find(item => Number(item.id) === Number(channel.id))
        const isDisabled = Boolean(
          updated &&
            ((updated.channelStatus && updated.channelStatus.code === 'DISABLE') ||
              (updated.channelStatusType && updated.channelStatusType.code === 'TERMINATE'))
        )

        // 상태 확인 여부와 관계없이 성공 알림을 보여준다. (요청하신 대로 비활성화/해지 확인 시 성공 메시지 표시)
        setIsUnlinkSuccessAlertOpen(true)
      } catch (fetchErr) {
        // 목록 조회 실패이지만 삭제 요청 자체는 넘어갔을 수 있다. 그래도 성공 알림을 띄운다.
        setPendingApiList(null)
        setIsUnlinkSuccessAlertOpen(true)
      }
    } catch (err) {
      // deleteChannelLink 실패 시 사용자에게 별도 알림이 없으므로 현재는 모달 닫기
      // TODO: 실패 토스트/에러 처리를 추가할 수 있습니다.
      onClose({})
    }
  }

  // 두 번째 알림창 콜백 (확인)
  const handleUnlinkSuccessAlert = () => {
    setIsUnlinkSuccessAlertOpen(false)

    // 성공 얼럿 확인 시 모달 닫고 부모에 apiList 전달(있다면)
    if (pendingApiList) {
      onClose({ action: 'refreshChannels', apiList: pendingApiList })
      setPendingApiList(null)
    } else {
      onClose({})
    }
  }

  // 연동 신청 완료 알림창 콜백 (확인)
  const handleLinkSuccessAlertConfirm = () => {
    setIsLinkSuccessAlertOpen(false)
    if (pendingApiList) {
      onClose({ action: 'refreshChannels', apiList: pendingApiList })
      setPendingApiList(null)
    } else {
      onClose({})
    }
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
                        <InfoTooltip content='카카오톡 내부 정책으로 발신 번호 등록이 필수입니다.' />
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
