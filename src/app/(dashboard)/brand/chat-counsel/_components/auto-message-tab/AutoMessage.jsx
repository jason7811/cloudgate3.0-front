import React, { useState, useMemo, useRef } from 'react'

import { useSearchParams, useRouter } from 'next/navigation'

import { useTheme } from '@mui/material/styles'

import Grid from '@mui/material/Grid2'

import Box from '@mui/material/Box'

import Typography from '@mui/material/Typography'

import Button from '@mui/material/Button'

import InputAdornment from '@mui/material/InputAdornment'

import TabBox from '@/components/navigation/TabBox/TabBox'

import { BaseCard, BaseCardContent } from '@/@brand/components'
import CustomTextField from '@/@core/components/mui/TextField'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'
import { CHAT_MESSAGE_CONFIG, KAKAO_MESSAGE_CONFIG, KAKAO_COUNSEL_LINK_STATUS } from '../shared/const'
import { getChannelData } from '@/app/(dashboard)/brand/channel/_components/mockData'

import CounselStatusView from './CounselStatusView'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'
import InfoBox from '@/@brand/components/InfoBox'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'
import { useAlert } from '@/components/dialog/AlertTwc/useAlert'

const AUTO_MESSAGE_TAB_LIST = [
  {
    value: 'chat message',
    label: '톡 상담 자동 메시지'
  },
  { value: 'kakao message', label: '카카오톡 상담톡 자동 메시지' }
]

const MessageInput = ({
  name,
  required = false,
  placeholder,
  maxLength = 200,
  value = '',
  onChange,
  tooltipContent
}) => {
  const currentLength = (value || '').length

  const handleChange = e => {
    const newValue = e.target.value

    // 최대 길이 제한
    if (maxLength && newValue.length <= maxLength) {
      onChange?.(e)
    } else if (!maxLength) {
      onChange?.(e)
    }
  }

  return (
    <Grid size={12}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Typography variant='h6'>
          {name}
          {required && (
            <Typography component='span' color='error.main' ml={0.5}>
              *
            </Typography>
          )}
        </Typography>
        <InfoTooltip content={tooltipContent} />
      </Box>
      <Box sx={{ position: 'relative', width: '864px' }}>
        <CustomTextField
          value={value}
          onChange={handleChange}
          fullWidth
          multiline
          minRows={4}
          maxRows={4}
          placeholder={placeholder}
          sx={{
            '& .MuiInputBase-root': {
              overflow: 'auto',
              '& textarea': {
                overflow: 'auto !important'
              }
            }
          }}
        />
        {maxLength && <TextCountLabel value={currentLength} limit={maxLength} />}
      </Box>
    </Grid>
  )
}

function AutoMessage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const theme = useTheme()
  const brandId = searchParams.get('brandId') || 'daegu' // 기본값 설정
  const [activeTab, setActiveTab] = useState('chat message')
  const [messageValues, setMessageValues] = useState({})
  const [kakaoMessageName, setKakaoMessageName] = useState('')
  const counselStatusViewRef = useRef(null)
  const { alertOpen, alertMessage, showAlert, closeAlert } = useAlert()
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)

  // ============================================
  // 카카오톡 상담톡 연동 상태 확인
  // !TODO: 실제 서버에서 내려주는 카카오톡 상담톡 연동 상태값 받아온 뒤, 승인 상태에 따른 버튼 표시 처리 필요
  // ============================================
  const channelData = getChannelData(brandId)
  const kakaoCounselChannel = channelData.find(channel => channel.channelType === 'kakao_counsel')

  // 연동 상태값 받아와서 저장
  const isKakaoCounselLinked = kakaoCounselChannel?.isLinked || false // true, false
  const channelStatus = kakaoCounselChannel?.status // 'pending', 'rejected'

  // 연동 상태 체크
  // 1. 연동 완료: isLinked === true
  // 2. 승인 요청 중: isLinked === false && status === 'pending'
  // 3. 반려: isLinked === false && status === 'rejected'
  // 4. 연동 필요: isLinked === false && status 없음
  const linkStatus = useMemo(() => {
    if (isKakaoCounselLinked) {
      return KAKAO_COUNSEL_LINK_STATUS.LINKED // 연동 완료
    }

    //* 검수 요청이라는 상태가 별도로 존재하는데, 이 상태를 어떤 식으로 받아와야 할지 모르겠어서 우선 pending으로 처리했습니다...
    if (channelStatus === 'pending') {
      return KAKAO_COUNSEL_LINK_STATUS.PENDING // 승인 요청 중
    }

    if (channelStatus === 'rejected') {
      return KAKAO_COUNSEL_LINK_STATUS.REJECTED // 반려
    }

    return KAKAO_COUNSEL_LINK_STATUS.NEEDS_LINK // 연동 필요
  }, [isKakaoCounselLinked, channelStatus])

  // 카카오톡 상담톡 자동 메시지 데이터
  const senderProfile =
    kakaoCounselChannel?.kakaoCounselChannelId && kakaoCounselChannel?.kakaoCounselChannelProfileKey
      ? `${kakaoCounselChannel.kakaoCounselChannelId}(${kakaoCounselChannel.kakaoCounselChannelProfileKey})`
      : ''

  // 등록일 포맷팅 (yyyy-mm-dd hh:mm:ss)
  const formatDate = dateString => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
  }

  // 등록일 (linkedDate 또는 현재 시간)
  const registrationDate = kakaoCounselChannel?.linkedDate
    ? formatDate(kakaoCounselChannel.linkedDate)
    : formatDate(new Date().toISOString())

  // 승인 상태 결정
  // 연동 상태에 따라 승인 상태 결정
  // - 연동 완료 → 'approved'
  // - 승인 요청 중 → 'pending'
  // - 반려 → 'rejected'
  // - 연동 필요 → 'pending' (기본값)
  // 상태값: 'pending' (승인 요청 전), 'reviewing' (검수 요청), 'approved' (승인 완료), 'rejected' (반려)
  const approvalStatus = useMemo(() => {
    if (linkStatus === KAKAO_COUNSEL_LINK_STATUS.LINKED) {
      return 'approved' // 연동 완료
    }

    if (linkStatus === KAKAO_COUNSEL_LINK_STATUS.REJECTED) {
      return 'rejected' // 반려
    }

    if (linkStatus === KAKAO_COUNSEL_LINK_STATUS.PENDING) {
      return 'pending' // 승인 요청 중
    }

    return 'pending' // 연동 필요 (기본값)
  }, [linkStatus])

  // 승인 상태 텍스트 및 색상
  const getApprovalStatusText = () => {
    switch (approvalStatus) {
      case 'pending':
        return '승인 요청 전'
      case 'reviewing':
        return '검수 요청'
      case 'approved':
        return '승인 완료'
      case 'rejected':
        return '반려'
      default:
        return '승인 요청 전'
    }
  }

  const getApprovalStatusColor = () => {
    switch (approvalStatus) {
      case 'rejected':
        return theme.palette.error.main
      case 'approved':
        return theme.palette.success.main
      case 'reviewing':
        return theme.palette.warning?.main || theme.palette.text.primary
      default:
        return theme.palette.text.primary
    }
  }

  const handleTabChange = event => {
    if (event.callbackType === 'tab') {
      setActiveTab(event.data)
    }
  }

  const handleMessageChange = (index, e) => {
    setMessageValues(prev => ({
      ...prev,
      [index]: e.target.value
    }))
  }

  // 필수 필드 검증
  const isSaveDisabled = useMemo(() => {
    if (activeTab !== 'chat message') return false

    return CHAT_MESSAGE_CONFIG.inputs.some((input, index) => {
      if (input.required) {
        const value = messageValues[index] || ''

        return value.trim() === ''
      }

      return false
    })
  }, [activeTab, messageValues])

  const handleSave = () => {
    // 저장 로직
    console.log('저장:', messageValues)
  }

  // 카카오톡 상담톡 자동 메시지 검증 함수 (에러가 있으면 에러 팝업 띄우고 false 반환, 통과하면 true 반환)
  const validateKakaoMessage = () => {
    if (!counselStatusViewRef.current) {
      showAlert(KAKAO_MESSAGE_CONFIG.alertMessage.VENDOR_NOT_ENTERED)

      return false
    }

    const messages = counselStatusViewRef.current.getMessages()
    const buttons = counselStatusViewRef.current.getButtons()
    const startMessage = messages.start || ''

    // 버튼이 추가되었는지 확인
    const hasButtons = Object.keys(buttons).some(navValue => {
      const buttonList = buttons[navValue] || []

      return buttonList.length > 0
    })

    // 1. 위탁사명 미입력 체크 (#{위탁사명} 포함 여부)
    if (!startMessage.includes('#{위탁사명}')) {
      showAlert(KAKAO_MESSAGE_CONFIG.alertMessage.VENDOR_NOT_ENTERED)

      return false
    }

    // 2. 위탁사 저장 안내 체크
    if (!startMessage.includes('위탁사 저장') && !startMessage.includes('저장')) {
      showAlert(KAKAO_MESSAGE_CONFIG.alertMessage.VENDOR_NOT_ENTERED)

      return false
    }

    // 3. 종료 방법 안내 체크 (!종료 또는 !end 포함 여부)
    if (!startMessage.includes('!종료') && !startMessage.includes('!end')) {
      showAlert(KAKAO_MESSAGE_CONFIG.alertMessage.VENDOR_NOT_ENTERED)

      return false
    }

    // 4. 버튼이 추가되었는데 입력 정보가 미입력인 경우 체크
    if (hasButtons) {
      const hasIncompleteButtons = Object.keys(buttons).some(navValue => {
        const buttonList = buttons[navValue] || []

        return buttonList.some(button => {
          // 버튼 타입이 선택되지 않았거나, 버튼명이 입력되지 않은 경우
          if (!button.buttonType || !button.buttonText) return true

          // 웹 링크나 앱 링크인 경우 링크 URL이 필요한지 체크
          if (button.buttonType === 'web-link' || button.buttonType === 'app-link') {
            if (!button.webMobileUrl) return true
          }

          // 웹 링크인 경우 PC URL 체크
          if (button.buttonType === 'web-link') {
            if (!button.pcUrl) return true
          }

          // 앱 링크인 경우 Android, iOS, Mobile 중 2개 이상 필요
          if (button.buttonType === 'app-link') {
            const urlCount = [button.androidUrl, button.iosUrl, button.mobileUrl].filter(Boolean).length

            if (urlCount < 2) return true
          }

          return false
        })
      })

      if (hasIncompleteButtons) {
        showAlert(KAKAO_MESSAGE_CONFIG.alertMessage.BUTTON_NOT_ENTERED)

        return false
      }
    }

    // 모든 검증 통과
    return true
  }

  // 신청하기 버튼 클릭 핸들러
  const handleKakaoApply = () => {
    // 먼저 검증 수행
    if (validateKakaoMessage()) {
      // 검증 통과 시 확인 다이얼로그 표시
      setConfirmDialogOpen(true)
    }

    // 검증 실패 시 validateKakaoMessage에서 이미 에러 팝업을 띄웠으므로 여기서는 아무것도 하지 않음
  }

  // 확인 다이얼로그에서 신청하기 클릭 시
  const handleConfirmApply = () => {
    setConfirmDialogOpen(false)

    // 실제 신청 로직 실행
    console.log('신청하기 실행')

    // TODO: 실제 API 호출 등 신청 로직 구현

    // 버튼이 추가된 경우 정상 팝업 표시
    if (counselStatusViewRef.current) {
      const buttons = counselStatusViewRef.current.getButtons()

      const hasButtons = Object.keys(buttons).some(navValue => {
        const buttonList = buttons[navValue] || []

        return buttonList.length > 0
      })

      if (hasButtons) {
        showAlert(KAKAO_MESSAGE_CONFIG.alertMessage.BUTTON_NOT_ENTERED)
      }
    }
  }

  // 탭에 따른 컨텐츠 렌더링
  const renderTabContent = () => {
    switch (activeTab) {
      case 'chat message':
        return (
          <Grid container spacing={6}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant='h6'>{CHAT_MESSAGE_CONFIG.title}</Typography>
              <Typography variant='body2'>{CHAT_MESSAGE_CONFIG.description}</Typography>
            </Box>
            <Grid size={12} border={1} borderColor='customColors.inputBorder' borderRadius='6px' sx={{ p: 6 }}>
              {CHAT_MESSAGE_CONFIG.inputs.map((input, index) => (
                <MessageInput
                  key={index}
                  name={input.name}
                  required={input.required}
                  placeholder={input.placeholder}
                  maxLength={input.maxLength}
                  value={messageValues[index] || ''}
                  onChange={e => handleMessageChange(index, e)}
                  tooltipContent={input.tooltipContent}
                />
              ))}
            </Grid>
          </Grid>
        )
      case 'kakao message':
        // 연동이 필요한 경우
        if (linkStatus === KAKAO_COUNSEL_LINK_STATUS.NEEDS_LINK) {
          return (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 1,
                minHeight: '260px'
              }}
            >
              <i className='tabler-link' />
              <Typography variant='body2' color='text.secondary'>
                카카오톡 상담톡 연동이 필요합니다.
              </Typography>
              <Button
                variant='outlined'
                color='primary'
                onClick={() => {
                  router.push(`/brand/channel?brandId=${brandId}`)
                }}
                sx={{ mt: 4 }}
              >
                채널 연동 페이지 이동
              </Button>
            </Box>
          )
        }

        return (
          <Grid container direction='column' spacing={6}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant='h6'>{KAKAO_MESSAGE_CONFIG.title}</Typography>
              <Typography variant='body2'>{KAKAO_MESSAGE_CONFIG.description}</Typography>
            </Box>
            <CustomTextField
              fullWidth
              labelText='발신 프로필'
              value={senderProfile}
              InputProps={{
                readOnly: true
              }}
            />

            <Grid size={12} sx={{ display: 'flex', flexDirection: 'row', gap: '10px', alignItems: 'flex-end' }}>
              <Grid size={4} sx={{ flex: 1 }}>
                <CustomTextField
                  fullWidth
                  labelText='등록일'
                  value={registrationDate}
                  InputProps={{
                    readOnly: true
                  }}
                />
              </Grid>
              <Grid size={4} sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
                  <CustomTextField
                    fullWidth
                    labelText='승인 상태'
                    value={getApprovalStatusText()}
                    InputProps={{
                      readOnly: true,
                      startAdornment: (
                        <InputAdornment position='start'>
                          <InfoTooltip content={KAKAO_MESSAGE_CONFIG.statusInfo} />
                        </InputAdornment>
                      )
                    }}
                    sx={{
                      flex: 1,
                      '& .MuiInputBase-input': {
                        color: getApprovalStatusColor()
                      }
                    }}
                  />
                  {approvalStatus === 'pending' && (
                    <Button variant='outlined' color='secondary' sx={{ whiteSpace: 'nowrap' }}>
                      요청 취소
                    </Button>
                  )}
                  {approvalStatus === 'rejected' && (
                    <Button variant='outlined' color='secondary' sx={{ whiteSpace: 'nowrap' }}>
                      메시지 수정
                    </Button>
                  )}
                </Box>
              </Grid>
              <Grid size={4} sx={{ flex: 1 }}>
                <CustomTextField
                  fullWidth
                  required
                  labelText='메시지명'
                  maxLength={20}
                  value={kakaoMessageName}
                  onChange={e => setKakaoMessageName(e.target.value)}
                  placeholder='메시지명을 입력하세요.'
                />
              </Grid>
            </Grid>
            {approvalStatus === 'approved' && (
              <Grid size={12} sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                <Button variant='outlined' color='primary' size='small' onClick={handleSave} disabled={isSaveDisabled}>
                  시스템 메시지 삭제
                </Button>
              </Grid>
            )}
          </Grid>
        )
      default:
        return null
    }
  }

  // * 최종 랜더링 컨텐츠
  return (
    <Grid container direction='column' spacing={6}>
      <Grid size={12}>
        <BaseCard>
          <TabBox
            tabList={AUTO_MESSAGE_TAB_LIST}
            callbackEvent={handleTabChange}
            activeTab={activeTab}
            marginBottom={4}
            sx={{ px: '30px', py: '15px' }}
          />
          <Grid size={12} borderTop={1} borderColor='divider'>
            <BaseCardContent>{renderTabContent()}</BaseCardContent>
          </Grid>
        </BaseCard>
      </Grid>
      {activeTab === 'chat message' && (
        <Grid sx={{ width: CONTENT_WIDTH }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant='contained' color='primary' onClick={handleSave} disabled={isSaveDisabled}>
              저장
            </Button>
          </Box>
        </Grid>
      )}
      {activeTab === 'kakao message' && (
        <Grid container direction='column' spacing={6} sx={{ width: CONTENT_WIDTH }}>
          {linkStatus !== KAKAO_COUNSEL_LINK_STATUS.NEEDS_LINK && (
            <>
              <CounselStatusView ref={counselStatusViewRef} />
              <InfoBox
                title={KAKAO_MESSAGE_CONFIG.infoBoxContent[0].title}
                content={KAKAO_MESSAGE_CONFIG.infoBoxContent[0].content}
                icon='tabler-info-circle'
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant='contained'
                  color='primary'
                  onClick={handleKakaoApply}
                  disabled={!kakaoMessageName || kakaoMessageName.trim() === ''}
                >
                  신청하기
                </Button>
              </Box>
            </>
          )}
        </Grid>
      )}
      {/* 확인 다이얼로그 */}
      <AlertTwc
        title={KAKAO_MESSAGE_CONFIG.alertMessage.SUCCESS_REQUEST.title}
        message={KAKAO_MESSAGE_CONFIG.alertMessage.SUCCESS_REQUEST.message}
        isOpen={confirmDialogOpen}
        useCancel={true}
        setButton={{ name: '신청하기', color: 'primary' }}
        callbackAlertEvent={buttonName => {
          if (buttonName === 'ok') {
            handleConfirmApply()
          } else {
            setConfirmDialogOpen(false)
          }
        }}
      />
      {/* 알림 다이얼로그 */}
      {alertOpen && (
        <AlertTwc
          title={alertMessage.title}
          message={alertMessage.message}
          isOpen={alertOpen}
          useCancel={false}
          setButton={{ name: '확인', color: 'primary' }}
          callbackAlertEvent={closeAlert}
        />
      )}
    </Grid>
  )
}

export default AutoMessage
