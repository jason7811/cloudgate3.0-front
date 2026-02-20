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
import Typography from '@mui/material/Typography'
import Fade from '@mui/material/Fade'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import InputAdornment from '@mui/material/InputAdornment'
import Tooltip from '@mui/material/Tooltip'

// Custom Components Imports
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import CustomTextField from '@/@core/components/mui/TextField'
import InfoBox from '@/@brand/components/InfoBox'
import { AlertTwc } from '@/components/dialog/AlertTwc'
import { toastGuide } from '@/utils/toast'

// API
import api from '@/api/brandApi'

// Constants Imports
import {
  NAVER_TALK_DIALOG_TITLE,
  NAVER_TALK_DIALOG_SUBTITLE,
  NAVER_TALK_WEBHOOK_URL_INSTRUCTION,
  NAVER_TALK_UNLINK_WARNING,
  NAVER_TALK_DIALOG_INFO
} from './const'

// Validation Imports
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'

const NaverTalkDialog = ({ isOpen, onClose, status, isLinked, channel, brandId }) => {
  // 연동 해지 다이얼로그 상태
  const [confirmUnlinkDialogOpen, setConfirmUnlinkDialogOpen] = useState(false)
  const [successUnlinkDialogOpen, setSuccessUnlinkDialogOpen] = useState(false)
  // 상담중 상태 존재 시 별도 확인 다이얼로그
  const [confirmExistChatUnlinkDialogOpen, setConfirmExistChatUnlinkDialogOpen] = useState(false)

  // 연동 요청 다이얼로그 상태
  const [confirmLinkDialogOpen, setConfirmLinkDialogOpen] = useState(false)
  const [successLinkDialogOpen, setSuccessLinkDialogOpen] = useState(false)

  // 중복 체크 상태/메시지
  const [checkingDuplicate, setCheckingDuplicate] = useState(false)
  const [duplicateCheckedSuccess, setDuplicateCheckedSuccess] = useState(false)
  const [duplicateAlertOpen, setDuplicateAlertOpen] = useState(false)
  const [duplicateAlertMessage, setDuplicateAlertMessage] = useState('')
  const [duplicateAlertIsError, setDuplicateAlertIsError] = useState(false)
  // 중복 체크에서 받아온 값 저장 (brandKey, webhook)
  const [duplicatedBrandKey, setDuplicatedBrandKey] = useState('')
  const [duplicatedWebhookUrl, setDuplicatedWebhookUrl] = useState('')
  // 연동 신청 후 전달할 최신 채널 리스트
  const [pendingApiList, setPendingApiList] = useState(null)

  // 초기값 가져오기 함수 통합
  const getInitialValue = fieldName => {
    // 자식 다이얼로그에 상세 데이터가 채워지는 경우:
    // - 연동 완료(isLinked) 또는 반려(status === 'rejected') 상태일 때 상세 데이터 사용
    const shouldUseChannelValue = isLinked || status === 'rejected'
    if (!shouldUseChannelValue || !channel) return ''

    // 서버 응답 구조: dataJson 객체(권장) 또는 data(문자열) 에 실제 값이 들어있음
    let dataJson = null

    if (channel.dataJson && typeof channel.dataJson === 'object') {
      dataJson = channel.dataJson
    } else if (channel.data) {
      // data가 문자열일 수 있으므로 파싱 시도
      if (typeof channel.data === 'string') {
        try {
          dataJson = JSON.parse(channel.data)
        } catch (e) {
          dataJson = null
        }
      } else if (typeof channel.data === 'object') {
        dataJson = channel.data
      }
    }

    // 필드명 ↔ dataJson 키 매핑
    switch (fieldName) {
      case 'naverTalkAccountId':
        return dataJson?.naverTalkId ?? channel?.naverTalkAccountId ?? ''
      case 'naverTalkApiKey':
        return dataJson?.sendApiKey ?? channel?.naverTalkApiKey ?? ''
      case 'naverTalkWebhookUrl':
        return dataJson?.webHookUrl ?? channel?.webHookUrl ?? ''
      default:
        return channel?.[fieldName] ?? ''
    }
  }

  // react-hook-form 설정 (setValue 추가)
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isValid }
  } = useForm({
    defaultValues: {
      naverTalkAccountId: '',
      naverTalkApiKey: '',
      naverTalkWebhookUrl: ''
    },
    mode: 'onChange',
    resolver: yupResolver(VALIDATION_SCHEMAS.naverTalk)
  })

  // channel이 변경되면 초기값 업데이트
  useEffect(() => {
    if (isOpen) {
      console.log('NaverTalkDialog channel or status changed:', channel, status, isLinked)
      reset({
        naverTalkAccountId: getInitialValue('naverTalkAccountId'),
        naverTalkApiKey: getInitialValue('naverTalkApiKey'),
        naverTalkWebhookUrl: getInitialValue('naverTalkWebhookUrl')
      })
      // 리셋 시 이전에 success 체크된 상태도 리셋
      setDuplicateCheckedSuccess(false)
      setDuplicateAlertOpen(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, channel, isLinked, status, reset])

  // required 필드 값 확인
  const naverTalkAccountId = watch('naverTalkAccountId')
  const naverTalkApiKey = watch('naverTalkApiKey')

  // 연동 버튼 비활성화 조건: required 필드가 비어있거나 연동 완료 상태
  const isLinkButtonDisabled = isLinked || !naverTalkAccountId?.trim() || !naverTalkApiKey?.trim()

  // 연동 상태 텍스트
  const getStatusText = () => {
    if (isLinked) return '연동 완료'
    if (status === 'pending') return '연동 요청 중'
    if (status === 'rejected') return '반려'
    return '연동 전'
  }

  // URL 복사 함수
  const handleCopyUrl = () => {
    const webhookUrl = watch('naverTalkWebhookUrl')
    if (webhookUrl) {
      navigator.clipboard.writeText(webhookUrl)
    }
  }

  // 중복 체크 핸들러
  const handleCheckDuplicate = async () => {
    const id = naverTalkAccountId?.trim()
    if (!id) return

    if (!brandId) {
      // 부모에서 brandId가 전달되지 않은 경우
      setDuplicateAlertMessage('브랜드 정보가 없습니다.')
      setDuplicateAlertIsError(true)
      setDuplicateAlertOpen(true)
      return
    }

    setCheckingDuplicate(true)
    try {
      // API 호출: GET /api/v1/service/brands/{brandId}/naver-talk-id/duplication?naverTalkId={id}
      const res = await api.channelLinkApi().checkNaverDuplicate({
        brandId,
        sendData: { naverTalkId: id }
      })

      // API wrapper returns axios response, normalize
      const json = res?.data ?? res

      // 서버가 error 객체를 성공 응답으로 보내는 경우도 있기 때문에 먼저 에러 코드 확인
      if (json?.error?.code === 'DUPLICATED_NAVER_TALK_ID') {
        setDuplicateAlertMessage('이미 존재하는 아이디입니다.')
        setDuplicateAlertIsError(true)
        setDuplicateAlertOpen(true)
        return
      }

      if (json?.webHookUrl || json?.brandKey) {
        const webhook = json?.webHookUrl ?? ''
        if (webhook) setValue('naverTalkWebhookUrl', webhook, { shouldValidate: true })
        // 저장: brandKey와 webhook을 보관하여 연동 신청 시 사용
        if (json?.brandKey) setDuplicatedBrandKey(json.brandKey)
        if (webhook) setDuplicatedWebhookUrl(webhook)
        setDuplicateAlertMessage('사용 가능한 아이디입니다.')
        setDuplicateAlertIsError(false)
        setDuplicateAlertOpen(true)
        setDuplicateCheckedSuccess(true) // 성공 상태: 입력 비활성화
        return
      }

      // 그 외: 성공 응답이나 포맷이 예상과 다를 때
      setDuplicateAlertMessage('중복 확인 결과를 가져올 수 없습니다.')
      setDuplicateAlertIsError(true)
      setDuplicateAlertOpen(true)
    } catch (err) {
      console.log('checkNaverDuplicate failed', err)
      // 서버가 4xx/5xx로 중복 응답을 보낼 때는 err.response.data에 정보가 있음
      const serverErrorCode = err?.response?.data?.error?.code
      const serverErrorMessage = err?.response?.data?.error?.message

      if (serverErrorCode === 'DUPLICATED_NAVER_TALK_ID') {
        setDuplicateAlertMessage('이미 존재하는 아이디입니다.')
        setDuplicateAlertIsError(true)
        setDuplicateAlertOpen(true)
      } else {
        const message = serverErrorMessage || '중복 확인 중 오류가 발생했습니다.'
        setDuplicateAlertMessage(message)
        setDuplicateAlertIsError(true)
        setDuplicateAlertOpen(true)
      }
    } finally {
      setCheckingDuplicate(false)
    }
  }

  // '다시 입력' 동작: 계정 입력 다시 활성화, 값 초기화
  const handleResetAccountInput = () => {
    setDuplicateCheckedSuccess(false)
    setValue('naverTalkAccountId', '', { shouldValidate: true })
    setValue('naverTalkWebhookUrl', '', { shouldValidate: true })
    setDuplicateAlertOpen(false)
  }

  // 다이얼로그 핸들러 통합
  const handleDialogClose = (dialogType, buttonName) => {
    if (dialogType === 'confirmUnlink') {
      // user confirmed normal unlink -> perform delete
      setConfirmUnlinkDialogOpen(false)
      if (buttonName === 'ok') {
        ;(async () => {
          try {
            if (!channel || !channel.id) return
            await api.channelLinkApi().deleteChannelLink({ moduleChannelId: channel.id })

            // refresh channel list for parent
            try {
              const allRes = await api.channelLinkApi().getAllChannelInfo({ brandId })
              const apiList = allRes?.data || []
              setPendingApiList(apiList)
            } catch (fetchErr) {
              setPendingApiList(null)
            }

            // show success alert
            setSuccessUnlinkDialogOpen(true)
          } catch (err) {
            // deletion failed: show error alert
            setDuplicateAlertMessage('연동 해지에 실패했습니다.')
            setDuplicateAlertIsError(true)
            setDuplicateAlertOpen(true)
          }
        })()
      }
    } else if (dialogType === 'successUnlink') {
      setSuccessUnlinkDialogOpen(false)
      // close and pass refreshed list if available
      if (pendingApiList) {
        onClose({ action: 'refreshChannels', apiList: pendingApiList })
        setPendingApiList(null)
      } else {
        onClose()
      }
      toastGuide({ title: '네이버톡톡', content: `채널 연동이 해지되었습니다.` })
    } else if (dialogType === 'confirmLink') {
      // 연동 확인을 누르면 createChannelLink 호출 후 성공/실패 처리
      setConfirmLinkDialogOpen(false)
      if (buttonName === 'ok') {
        ;(async () => {
          try {
            // 요청 페이로드 구성
            const payload = {
              channelName: 'NAVER_TALK',
              naverTalkTalkChannelDataCreateRequest: {
                sendApiKey: naverTalkApiKey,
                naverTalkId: naverTalkAccountId,
                brandKey: duplicatedBrandKey || '',
                webHookUrl: duplicatedWebhookUrl || '',
                naverTalkChat: ''
              }
            }

            // createChannelLink 호출
            await api.channelLinkApi().createChannelLink({ brandId, sendData: payload })

            // 연동 성공 후 전체 채널 목록 재조회
            try {
              const allRes = await api.channelLinkApi().getAllChannelInfo({ brandId })
              const apiList = allRes?.data || []
              setPendingApiList(apiList)
            } catch (fetchErr) {
              setPendingApiList(null)
            }

            // 성공 다이얼로그 오픈
            console.log('연동 요청')
            setSuccessLinkDialogOpen(true)
          } catch (err) {
            // 실패: 사용자에게 알림
            console.log('createChannelLink failed', err)
            setDuplicateAlertMessage('연동 신청에 실패했습니다.')
            setDuplicateAlertIsError(true)
            setDuplicateAlertOpen(true)
          }
        })()
      }
    } else if (dialogType === 'successLink') {
      setSuccessLinkDialogOpen(false)
      // 성공 다이얼로그 확인 시 모달 닫고 부모에 apiList 전달(있다면)
      if (pendingApiList) {
        onClose({ action: 'refreshChannels', apiList: pendingApiList })
        setPendingApiList(null)
      } else {
        onClose()
      }
    }
  }

  // 연동 해지 핸들러
  const handleUnlink = async () => {
    // check active chat rooms first
    if (!channel || !channel.id) return

    try {
      const sendData = { brandId, moduleChannelId: channel.id }
      const res = await api.brandManagement().checkActiveChatRoom({ sendData })
      const exists = Boolean(res?.data?.exists)

      if (exists) {
        // there are active chat rooms -> show stronger warning
        setConfirmExistChatUnlinkDialogOpen(true)
      } else {
        // no active chat rooms -> normal unlink confirm
        setConfirmUnlinkDialogOpen(true)
      }
    } catch (err) {
      // if check fails, fall back to normal confirm
      setConfirmUnlinkDialogOpen(true)
    }
  }

  // 제출 핸들러
  const onSubmit = data => {
    if (isLinked) {
      onClose()
      return
    }
    setConfirmLinkDialogOpen(true)
  }

  // 상담중 상태 존재 시 확인 다이얼로그 콜백
  const handleExistChatUnlinkConfirm = async buttonName => {
    setConfirmExistChatUnlinkDialogOpen(false)
    if (buttonName === 'ok') {
      try {
        if (!channel || !channel.id) return
        await api.channelLinkApi().deleteChannelLink({ moduleChannelId: channel.id })

        try {
          const allRes = await api.channelLinkApi().getAllChannelInfo({ brandId })
          const apiList = allRes?.data || []
          setPendingApiList(apiList)
        } catch (fetchErr) {
          setPendingApiList(null)
        }

        setSuccessUnlinkDialogOpen(true)
      } catch (err) {
        setDuplicateAlertMessage('연동 해지에 실패했습니다.')
        setDuplicateAlertIsError(true)
        setDuplicateAlertOpen(true)
      }
    }
  }

  return (
    <>
      <Dialog maxWidth='sm' fullWidth open={isOpen} onClose={onClose} TransitionComponent={Fade}>
        <CustomDialogTitle title={NAVER_TALK_DIALOG_TITLE} subtitle={NAVER_TALK_DIALOG_SUBTITLE} />
        <DialogContent sx={{ px: 11, py: 6 }}>
          <Grid container spacing={6}>
            {/* 톡톡 계정 ID */}
            <Grid size={12}>
              <Controller
                name='naverTalkAccountId'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    required
                    labelText='톡톡 계정 ID'
                    placeholder='톡톡 계정 ID를 입력 후 중복 체크해주세요. (예시: wtwcm3)'
                    value={field.value || ''}
                    error={Boolean(errors.naverTalkAccountId)}
                    helperText={errors.naverTalkAccountId?.message || ''}
                    action={
                      !isLinked ? (
                        <Button
                          variant='outlined'
                          color='secondary'
                          onClick={duplicateCheckedSuccess ? handleResetAccountInput : handleCheckDuplicate}
                          disabled={
                            isLinked ||
                            (duplicateCheckedSuccess
                              ? false
                              : !field.value || field.value.trim() === '' || checkingDuplicate)
                          }
                        >
                          {duplicateCheckedSuccess ? '다시 입력' : '중복 체크'}
                        </Button>
                      ) : undefined
                    }
                    InputProps={{
                      readOnly: isLinked || duplicateCheckedSuccess,
                      startAdornment: (
                        <InputAdornment position='start'>
                          <Tooltip
                            arrow
                            title={
                              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                <img src={'/images/tooltip/navertalk_id_tooltip.png'} width={200} alt='' />
                                <Typography
                                  variant='Tooltip'
                                  sx={{ color: theme => theme.palette?.SnackbarContent?.color, textAlign: 'center' }}
                                >
                                  톡톡 파트너 센터 &gt; 톡톡 계정 관리 &gt;
                                  <br />
                                  페이지 좌측 상단 ID 입력
                                </Typography>
                              </Box>
                            }
                            placement='bottom'
                            componentsProps={{
                              tooltip: {
                                sx: {
                                  backgroundColor: theme => theme.palette?.SnackbarContent?.bg,
                                  padding: '10px 12px',
                                  boxShadow: 'none',
                                  maxWidth: 'none'
                                }
                              }
                            }}
                          >
                            <i className='tabler-info-circle' style={{ fontSize: '20px', cursor: 'pointer' }} />
                          </Tooltip>
                        </InputAdornment>
                      )
                    }}
                  />
                )}
              />
            </Grid>

            {/* 보내기 API 키 */}
            <Grid size={12}>
              <Controller
                name='naverTalkApiKey'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    required
                    labelText='보내기 API 키'
                    placeholder='보내기 API 인증키를 입력해주세요.'
                    value={field.value || ''}
                    error={Boolean(errors.naverTalkApiKey)}
                    helperText={errors.naverTalkApiKey?.message || ''}
                    InputProps={{
                      readOnly: isLinked,
                      startAdornment: (
                        <InputAdornment position='start'>
                          <Tooltip
                            arrow
                            title={
                              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                <img src={'/images/tooltip/navertalk_send_tooltip.png'} width={350} alt='' />
                                <Typography
                                  variant='Tooltip'
                                  sx={{ color: theme => theme.palette?.SnackbarContent?.color, textAlign: 'center' }}
                                >
                                  파트너 센터 개발자 도구 - 챗봇 API 설정 메뉴 참고
                                </Typography>
                              </Box>
                            }
                            placement='bottom'
                            componentsProps={{
                              tooltip: {
                                sx: {
                                  backgroundColor: theme => theme.palette?.SnackbarContent?.bg,
                                  padding: '10px 12px',
                                  boxShadow: 'none',
                                  maxWidth: 'none'
                                }
                              }
                            }}
                          >
                            <i className='tabler-info-circle' style={{ fontSize: '20px', cursor: 'pointer' }} />
                          </Tooltip>
                        </InputAdornment>
                      )
                    }}
                  />
                )}
              />
            </Grid>

            {/* Webhook URL */}
            <Grid size={12}>
              <Controller
                name='naverTalkWebhookUrl'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    disabled={!isLinked}
                    labelText='Webhook URL'
                    placeholder='톡톡 계정 ID 중복 체크 시 자동 생성'
                    value={field.value || ''}
                    error={Boolean(errors.naverTalkWebhookUrl)}
                    helperText={errors.naverTalkWebhookUrl?.message || ''}
                    action={
                      isLinked ? (
                        <Button variant='outlined' color='secondary' onClick={handleCopyUrl}>
                          URL 복사
                        </Button>
                      ) : undefined
                    }
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position='start'>
                          <Tooltip
                            arrow
                            title={
                              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                <img src={'/images/tooltip/navertalk_webhook_tooltip.png'} width={350} alt='' />
                                <Typography
                                  variant='Tooltip'
                                  sx={{ color: theme => theme.palette?.SnackbarContent?.color, textAlign: 'center' }}
                                >
                                  파트너 센터 개발자 도구 - 챗봇 API 설정 메뉴 참고
                                </Typography>
                              </Box>
                            }
                            placement='bottom'
                            componentsProps={{
                              tooltip: {
                                sx: {
                                  backgroundColor: theme => theme.palette?.SnackbarContent?.bg,
                                  padding: '10px 12px',
                                  boxShadow: 'none',
                                  maxWidth: 'none'
                                }
                              }
                            }}
                          >
                            <i className='tabler-info-circle' style={{ fontSize: '20px', cursor: 'pointer' }} />
                          </Tooltip>
                        </InputAdornment>
                      )
                    }}
                  />
                )}
              />
              {isLinked && (
                <Typography variant='HelperText' color='text.secondary' sx={{ mt: 1 }}>
                  {NAVER_TALK_WEBHOOK_URL_INSTRUCTION}
                </Typography>
              )}
            </Grid>

            {/* 연동 상태 */}
            <Grid size={12}>
              <Box sx={{ display: 'flex', gap: 2, width: '100%', alignItems: 'flex-end' }}>
                <CustomTextField
                  fullWidth
                  labelText='연동 상태'
                  value={getStatusText()}
                  InputProps={{
                    readOnly: true
                  }}
                />
                {isLinked && (
                  <Button
                    variant='outlined'
                    color='secondary'
                    onClick={handleUnlink}
                    sx={{ whiteSpace: 'nowrap', height: 'fit-content' }}
                  >
                    연동 해지
                  </Button>
                )}
              </Box>
              {isLinked && (
                <Typography variant='HelperText' color='error' sx={{ mt: 1, whiteSpace: 'pre-line' }}>
                  {NAVER_TALK_UNLINK_WARNING}
                </Typography>
              )}
            </Grid>

            {/* 정보 박스 */}
            <Grid size={12}>
              <InfoBox
                title={NAVER_TALK_DIALOG_INFO.title}
                content={NAVER_TALK_DIALOG_INFO.content}
                width='full'
                icon='tabler-info-circle'
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
          <Button variant='tonal' color='secondary' onClick={onClose}>
            취소
          </Button>
          <Button variant='contained' color='primary' onClick={handleSubmit(onSubmit)} disabled={isLinkButtonDisabled}>
            확인
          </Button>
        </DialogActions>
      </Dialog>

      {/* 중복 체크 결과 알림 */}
      <AlertTwc
        message={duplicateAlertMessage}
        isOpen={duplicateAlertOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={() => setDuplicateAlertOpen(false)}
      />

      {/* 상담중 상태 존재 시 경고/확인 다이얼로그 (changePosition=true) */}
      <AlertTwc
        title='상담중 상태의 상담방이 존재합니다.'
        message={`아직 진행 중인 상담이 있습니다.\n채널 연동을 해지하면 남아 있는 상담은 강제 종료됩니다.\n정말로 해지하시겠습니까?`}
        isOpen={confirmExistChatUnlinkDialogOpen}
        useCancel={true}
        setButton={{ name: '해지', color: 'primary' }}
        changePosition={true}
        callbackAlertEvent={buttonName => handleExistChatUnlinkConfirm(buttonName)}
      />

      {/* 연동 해지/성공/취소 다이얼로그들 (기존) */}
      <AlertTwc
        title='네이버톡톡 연동을 해지하시겠습니까?'
        message={`톡톡 파트너 센터에서 챗봇 API\n이용 약관 철회를 하셔야 합니다.`}
        isOpen={confirmUnlinkDialogOpen}
        useCancel={true}
        callbackAlertEvent={buttonName => handleDialogClose('confirmUnlink', buttonName)}
      />

      <AlertTwc
        message='네이버톡톡 연동이 해지되었습니다.'
        isOpen={successUnlinkDialogOpen}
        useCancel={false}
        callbackAlertEvent={() => handleDialogClose('successUnlink')}
      />

      <AlertTwc
        title='네이버톡톡을 연동합니다.'
        message={`Webhook URL을 네이버톡톡 \n파트너 센터에꼭 등록해 주세요.`}
        isOpen={confirmLinkDialogOpen}
        useCancel={true}
        setButton={{ name: '연동', color: 'primary' }}
        callbackAlertEvent={buttonName => handleDialogClose('confirmLink', buttonName)}
      />

      <AlertTwc
        message='네이버톡톡이 연동되었습니다.'
        isOpen={successLinkDialogOpen}
        useCancel={false}
        callbackAlertEvent={() => handleDialogClose('successLink')}
      />
    </>
  )
}

export default NaverTalkDialog
