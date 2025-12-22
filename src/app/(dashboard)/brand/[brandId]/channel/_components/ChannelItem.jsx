import { useState } from 'react'
import Image from 'next/image'

// MUI Imports
import { Box, Typography, Button, Select, MenuItem } from '@mui/material'

// Core Components Imports
import CustomTextField from '@core/components/mui/TextField'

// Constants Imports
import { CHANNEL_GUIDE_URL } from './const'

const ChannelItem = ({
  icon,
  title,
  linkedDate,
  isLinked = false,
  status = 'none', // 'none' | 'pending' | 'rejected'
  channelType, // 'webchat' | 'message' | 'kakao_counsel' | 'kakao_alarm' | 'naver_talk' | 'email'
  isEnabled, // 웹챗/챗봇용: 사용/사용 안 함
  emails = [], // 이메일 리스트
  onLinkClick,
  onDetailClick,
  onGuideClick,
  onAutoCloseClick, // 카카오 상담톡 자동 종료 설정 핸들러
  onNewEmailClick, // 이메일 신규 버튼 핸들러
  hasNext = false
}) => {
  // 이메일 선택 상태 (이메일 주소를 키로 사용)
  const getEmailValue = emailItem => {
    if (typeof emailItem === 'string') return emailItem
    return emailItem.email
  }

  const getEmailDisplayText = emailItem => {
    if (typeof emailItem === 'string') return emailItem
    return emailItem.alias ? `${emailItem.email} (${emailItem.alias})` : emailItem.email
  }

  const [selectedEmail, setSelectedEmail] = useState(emails.length > 0 ? getEmailValue(emails[0]) : '')

  // 상태 텍스트
  const getStatusText = () => {
    // 웹챗/챗봇: 사용 중 / 사용 안 함 상태 표시
    if (channelType === 'webchat' && isLinked && isEnabled === false) {
      return '(사용 안 함)'
    } else if (channelType === 'webchat' && isLinked && isEnabled === true) {
      return '(사용 중)'
    }
    // 메시지, 카카오 알림톡: 연동 요청 중, 반려 상태 표시
    if ((channelType === 'message' || channelType === 'kakao_alarm') && !isLinked) {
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

  // 이메일 입력 필드 렌더링
  const renderEmailField = () => {
    if (emails.length > 1) {
      return (
        <CustomTextField
          select
          size='small'
          value={selectedEmail}
          onChange={e => setSelectedEmail(e.target.value)}
          placeholder={emails.length > 0 ? getEmailDisplayText(emails[0]) : ''}
          sx={{
            '& .MuiInputBase-root': {
              height: '32px'
            }
          }}
          SelectProps={{
            renderValue: value => {
              const emailItem = emails.find(e => getEmailValue(e) === value)
              return emailItem ? getEmailDisplayText(emailItem) : value
            }
          }}
        >
          {emails.map((emailItem, index) => {
            const emailValue = getEmailValue(emailItem)
            const displayText = getEmailDisplayText(emailItem)
            return (
              <MenuItem key={index} value={emailValue}>
                {displayText}
              </MenuItem>
            )
          })}
        </CustomTextField>
      )
    }
    return (
      <CustomTextField
        size='small'
        value={emails.length > 0 ? getEmailDisplayText(emails[0]) : ''}
        placeholder={emails.length > 0 ? getEmailDisplayText(emails[0]) : '이메일을 입력하세요'}
        InputProps={{
          readOnly: true
        }}
        sx={{
          '& .MuiInputBase-root': {
            height: '32px'
          }
        }}
      />
    )
  }

  // 연동 완료 상태의 버튼들 렌더링
  const renderLinkedButtons = () => {
    // 이메일: 이메일 입력창 + 상세 + 신규
    if (channelType === 'email') {
      return (
        <>
          {renderEmailField()}
          <Button variant='outlined' color='secondary' size='small' onClick={onDetailClick} sx={{ minWidth: 'unset' }}>
            상세
          </Button>
          <Button variant='contained' color='primary' size='small' onClick={onNewEmailClick} sx={{ minWidth: 'unset' }}>
            신규
          </Button>
        </>
      )
    }

    // 카카오 상담톡: 자동 종료 설정 + 상세
    if (channelType === 'kakao_counsel') {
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
          {isLinked && linkedDate && (
            <Typography variant='body2' color='text.secondary'>
              연동일: {linkedDate}
            </Typography>
          )}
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
