'use client'

import Image from 'next/image'

// MUI Imports
import { Box, Typography, Button } from '@mui/material'

// Core Components Imports

// Constants Imports
import { CHANNEL_GUIDE_URL } from './const'

const ChannelItem = ({
  icon,
  title,
  linkedDate,
  isLinked = false,
  status = 'none', // 'none' | 'pending' | 'rejected'
  channelType, // 'web_chat' | 'sms' | 'kakao_talk' | 'kakao_instant_message' | 'naver_talk'
  isWebchatEnable, // 웹챗/챗봇용: 사용/사용 안 함
  rawData = null, // formatChannelList에서 넘어오는 dataJson 객체

  onLinkClick,
  onDetailClick,
  onGuideClick,
  onAutoCloseClick, // 카카오 상담톡 자동 종료 설정 핸들러
  hasNext = false
}) => {
  // 상태 텍스트
  const getStatusText = () => {
    // 웹챗/챗봇: 사용 중 / 사용 안 함 상태 표시
    if (channelType === 'web_chat' && isLinked && !isWebchatEnable) {
      // console.log('web_chat && isLinked && isWebchatEnable === false 사용안함')
      return '(사용안함)'
    } else if (channelType === 'web_chat' && isLinked && isWebchatEnable) {
      // console.log('web_chat && isLinked && isWebchatEnable === true 사용')
      return '(사용)'
    }

    // 메시지, 카카오 알림톡: 연동 요청 중, 반려 상태 표시
    if ((channelType === 'sms' || channelType === 'kakao_instant_message') && !isLinked) {
      if (status === 'pending') return '(연동 요청 중)'
      if (status === 'rejected') return '(반려)'
    }

    return null
  }

  const statusText = getStatusText()

  // 이용가이드 클릭 핸들러
  const handleGuideClick = () => {
    // onGuideClick이 있으면 실행
    if (onGuideClick) {
      onGuideClick()
    }

    // channelType에 맞는 링크 열기
    if (channelType && CHANNEL_GUIDE_URL[channelType]) {
      window.open(CHANNEL_GUIDE_URL[channelType], '_blank')
    }
  }

  // 연동 완료 상태의 버튼들 렌더링
  const renderLinkedButtons = () => {
    // 카카오 상담톡: 자동 종료 설정 + 상세
    if (channelType === 'kakao_talk' || channelType === 'naver_talk') {
      return (
        <>
          <Button variant='outlined' color='primary' size='small' onClick={onAutoCloseClick}>
            자동 종료 설정
          </Button>
          <Button variant='tonal' color='primary' size='small' onClick={onDetailClick} sx={{ minWidth: 'unset' }}>
            상세
          </Button>
        </>
      )
    }

    if (channelType === 'web_chat') {
      return (
        <>
          <Button variant='outlined' color='primary' size='small' onClick={onDetailClick}>
            자동 종료 설정
          </Button>
        </>
      )
    }

    // 나머지 채널: 상세 버튼만
    return (
      <Button variant='tonal' color='primary' size='small' onClick={onDetailClick} sx={{ minWidth: 'unset' }}>
        상세
      </Button>
    )
  }

  //* 최종 Channel Item 렌더링
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        ...(hasNext && { borderBottom: '1px solid #E0E0E0' }),
        height: '62px'
      }}
    >
      {/* 왼쪽 정렬: 아이콘 - 타이포그래피 - 버튼 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* 아이콘 */}
        {icon && <Image src={icon} alt={title} width={30} height={30} />}

        {/* 타이포그래피 (제목, 연동일 세로 배치) */}
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='body1Medium' color='text.primary'>
              {title}
            </Typography>
            {statusText && (
              <Typography variant='body1Medium' color={status === 'rejected' ? 'error.main' : 'text.primary'}>
                {statusText}
              </Typography>
            )}
          </Box>
          {/* 연동 완료된 채널인 경우에만 연동일을 표시합니다. */}
          {isLinked && linkedDate ? (
            <Typography variant='body2' color='text.secondary'>
              연동일: {linkedDate}
            </Typography>
          ) : null}
        </Box>
      </Box>

      {/* 오른쪽 정렬: 버튼들 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {isLinked ? (
          renderLinkedButtons()
        ) : (
          <Button variant='contained' color='primary' size='small' onClick={onLinkClick} sx={{ minWidth: 'unset' }}>
            연동
          </Button>
        )}
        <Button variant='outlined' color='secondary' size='small' onClick={handleGuideClick}>
          이용가이드
        </Button>
      </Box>
    </Box>
  )
}

export default ChannelItem
