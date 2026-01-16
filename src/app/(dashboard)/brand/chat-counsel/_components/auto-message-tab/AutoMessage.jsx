import React, { useState, useMemo } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useTheme } from '@mui/material/styles'
import TabBox from '@/components/navigation/TabBox/TabBox'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import { BaseCard, BaseCardContent } from '@/@brand/components'
import CustomTextField from '@/@core/components/mui/TextField'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'
import { CHAT_MESSAGE_CONFIG, KAKAO_MESSAGE_CONFIG } from '../shared/const'
import { getChannelData } from '@/app/(dashboard)/brand/channel/_components/mockData'
import InputAdornment from '@mui/material/InputAdornment'
import CounselStatusView from './CounselStatusView'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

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

  // ============================================
  // 카카오톡 상담톡 연동 상태 확인
  // ============================================
  const channelData = getChannelData(brandId)
  const kakaoCounselChannel = channelData.find(channel => channel.channelType === 'kakao_counsel')

  // 연동 상태값 받아와서 저장
  const isKakaoCounselLinked = kakaoCounselChannel?.isLinked || false // true, false
  const channelStatus = kakaoCounselChannel?.status // 'pending', 'rejected'

  // UI 표시 조건
  // - 연동 완료 (isLinked: true) → 정보 표시, 승인 완료
  // - 승인 요청 중 (isLinked: false, status: 'pending') → 정보 표시, 승인 요청 중
  // - 반려 (isLinked: false, status: 'rejected') → 정보 표시, 반려
  // - 연동 필요 (isLinked: false, status 없음) → 연동 필요 UI 표시
  const needsLink = !isKakaoCounselLinked && !channelStatus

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
  // - 연동 완료 (isLinked: true) → 'approved'
  // - 그 외 → status 값 사용 ('pending', 'rejected')
  const approvalStatus = isKakaoCounselLinked ? 'approved' : channelStatus || 'pending'

  // 승인 상태 텍스트 및 색상
  const getApprovalStatusText = () => {
    switch (approvalStatus) {
      case 'pending':
        return '승인 요청 전'
      case 'rejected':
        return '반려'
      case 'approved':
        return '승인 완료'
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
        // 연동이 필요한 경우 (isLinked: false, status 없음)
        if (needsLink) {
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
                          <InfoTooltip content={KAKAO_MESSAGE_CONFIG.status} />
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
                <Button variant='outlined' color='primary' onClick={handleSave} disabled={isSaveDisabled}>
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
        <Grid sx={{ width: CONTENT_WIDTH }}>
          <CounselStatusView />
        </Grid>
      )}
    </Grid>
  )
}

export default AutoMessage
