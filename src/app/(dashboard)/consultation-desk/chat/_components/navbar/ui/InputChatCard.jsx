import React, { useState, useMemo, useCallback } from 'react'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@core/components/mui/Avatar'
import Image from 'next/image'
import dayjs from 'dayjs'
import { useTheme } from '@mui/material/styles'
import { mapChatToListItem } from '@/app/(dashboard)/consultation-desk/chat/_components/shared'

// 상수
const CHANNEL_ICON_MAP = {
  MAIL: '/images/icon/email_icon.svg',
  KAKAO_TALK: '/images/icon/kakao_counsel_icon.svg',
  NAVER_TALK: '/images/icon/naver_talk_icon.svg',
  WEB_CHAT: '/images/icon/webchat_icon.svg'
}

const InputChatCard = ({ chatData, onClick }) => {
  const theme = useTheme()
  const [isClicked, setIsClicked] = useState(false)
  const [isPressed, setIsPressed] = useState(false)

  // 데이터 변환 및 기본값 설정
  const data = useMemo(() => (chatData ? mapChatToListItem(chatData) : null), [chatData])

  // 데이터 추출
  const customerName = data?.customerName || '알 수 없음'
  const brandName = data?.brandName || '-'
  const categoryName = data?.categoryName || '분류 없음'
  const lastMessageTime = data?.lastMessageTime || data?.requestTime
  const avatarUrl = data?.avatarUrl
  const avatarText = brandName?.charAt(0)
  const channelIcon = CHANNEL_ICON_MAP[data?.channelName] || null

  // 현재 시간 - 인입 시간으로 시간 차이 계산 (분 단위)
  const diffMinutes = useMemo(() => {
    if (!lastMessageTime) return null
    return dayjs().diff(dayjs(lastMessageTime), 'minute')
  }, [lastMessageTime])

  // 시간 기반 색상 결정
  const getTimeBasedColor = useCallback(
    (type = 'border') => {
      if (!lastMessageTime || diffMinutes === null) {
        return type === 'border' ? '#e0e0e0' : undefined
      }

      if (diffMinutes <= 5) {
        return type === 'border' ? 'success.main' : 'success.mainOpacity'
      } else if (diffMinutes < 10) {
        return type === 'border' ? 'warning.main' : 'warning.mainOpacity'
      } else {
        return type === 'border' ? 'error.main' : 'error.mainOpacity'
      }
    },
    [lastMessageTime, diffMinutes]
  )

  // Rating 기반 Alert 설정
  const { hasAlert, alertColor } = useMemo(() => {
    const ratingAverageNum =
      data?.ratingAverage !== undefined && data?.ratingAverage !== null ? Number(data.ratingAverage) : null
    const isValidRating = ratingAverageNum !== null && !isNaN(ratingAverageNum)

    if (!isValidRating) return { hasAlert: false, alertColor: undefined }

    if (ratingAverageNum === 0) {
      return { hasAlert: true, alertColor: 'error' }
    } else if (ratingAverageNum === 1 || ratingAverageNum === 2) {
      return { hasAlert: true, alertColor: 'warning' }
    }

    return { hasAlert: false, alertColor: undefined }
  }, [data?.ratingAverage])

  // 날짜/시간 포맷팅
  const { dateStr, timeStr } = useMemo(() => {
    if (!lastMessageTime) return { dateStr: '', timeStr: '' }
    return {
      dateStr: dayjs(lastMessageTime).format('YYYY-MM-DD'),
      timeStr: dayjs(lastMessageTime).format('HH:mm')
    }
  }, [lastMessageTime])

  // 스타일 계산
  const borderColor = useMemo(() => getTimeBasedColor('border'), [getTimeBasedColor])
  const backgroundColor = useMemo(() => {
    // 클릭/누름 상태일 때는 기존 로직 사용
    if (isClicked || isPressed) {
      return getTimeBasedColor('background')
    }
    // diffMinutes가 10분 이상이면 기본 배경색 error.lighterOpacity
    if (diffMinutes !== null && diffMinutes >= 10) {
      return 'error.lighterOpacity'
    }
    return undefined
  }, [isClicked, isPressed, getTimeBasedColor, diffMinutes])

  // 이벤트 핸들러
  const handleMouse = useCallback(type => {
    if (type === 'down') {
      setIsPressed(true)
    } else if (type === 'up' || type === 'leave') {
      setIsPressed(false)
    }
  }, [])

  const handleClick = useCallback(() => {
    setIsClicked(prev => !prev)
    onClick?.()
  }, [onClick])

  return (
    <Card
      onMouseDown={() => handleMouse('down')}
      onMouseUp={() => handleMouse('up')}
      onMouseLeave={() => handleMouse('leave')}
      onClick={handleClick}
      sx={{
        width: '172px',
        height: '54px',
        boxShadow: 'none',
        border: '1px solid',
        borderColor: borderColor,
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        px: '8px',
        cursor: 'pointer',
        backgroundColor: backgroundColor,
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: isPressed ? '300px' : '0px',
          height: isPressed ? '300px' : '0px',
          borderRadius: '50%',
          backgroundColor: backgroundColor || 'rgba(0, 0, 0, 0.08)',
          transform: 'translate(-50%, -50%)',
          transition: isPressed
            ? 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1), height 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s'
            : 'width 0s, height 0s, opacity 0s',
          opacity: isPressed ? 1 : 0,
          zIndex: 0
        },
        '& > *': {
          position: 'relative',
          zIndex: 1
        },
        '&:hover': {
          borderWidth: '2px',
          borderColor: borderColor
        },
        transition: 'background-color 0.1s'
      }}
    >
      <Box sx={{ display: 'flex', height: '38px', alignItems: 'center', gap: '8px', width: '100%', minWidth: 0 }}>
        {/* 왼쪽 아바타 영역 */}
        <Box sx={{ position: 'relative', flexShrink: 0 }}>
          <Avatar
            src={avatarUrl || undefined}
            sx={{
              width: '38px',
              height: '38px',
              bgcolor: 'grey.200',
              color: 'text.primary',
              fontSize: '15px',
              fontWeight: 400,
              ...(!avatarUrl && {
                border: '1px solid',
                borderColor: 'divider'
              })
            }}
          >
            {avatarUrl ? (
              <Image src={avatarUrl} alt='avatar' width={38} height={38} />
            ) : (
              <Typography variant='body2'>{avatarText}</Typography>
            )}
          </Avatar>
          {/* 채널 아이콘 - 아바타 하단 오른쪽 */}
          {channelIcon && (
            <Box
              sx={{
                position: 'absolute',
                bottom: '-3px',
                right: '-2px',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Image src={channelIcon} alt='channel' width={14} height={14} style={{ borderRadius: '50%' }} />
            </Box>
          )}
        </Box>

        {/* 오른쪽 텍스트 영역 */}
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          {/* 고객 이름 */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 }}>
            {hasAlert && alertColor && (
              <Box
                sx={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <i
                  className='tabler-alert-circle'
                  style={{ fontSize: '14px', letterSpacing: '1.5px', color: theme.palette[alertColor].main }}
                />
              </Box>
            )}
            <Typography
              variant='body2Medium'
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                color: 'text.primary',
                minWidth: 0
              }}
            >
              {customerName}
            </Typography>
          </Box>

          {/* 브랜드 > 카테고리 */}
          <Typography
            variant='mini'
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '2px',
              minWidth: 0
            }}
          >
            <Box component='span' sx={{ color: 'primary.main', flexShrink: 0 }}>
              {brandName}
            </Box>
            <Box component='span' sx={{ color: 'text.subtitle', flexShrink: 0 }}>
              {' > '}
            </Box>
            <Box
              component='span'
              sx={{
                color: 'text.subtitle',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                breakWords: false,
                minWidth: 0
              }}
            >
              {categoryName}
            </Box>
          </Typography>

          {/* 날짜/시간 */}
          {dateStr && (
            <Typography
              variant='mini'
              sx={{
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Box component='span' sx={{ color: 'text.primary' }}>
                {dateStr}
              </Box>
              <Box component='span' sx={{ color: 'text.subtitle' }}>
                {timeStr}
              </Box>
            </Typography>
          )}
        </Box>
      </Box>
    </Card>
  )
}

export default InputChatCard
