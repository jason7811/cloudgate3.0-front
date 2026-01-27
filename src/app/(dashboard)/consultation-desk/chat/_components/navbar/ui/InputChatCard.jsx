import React, { useState } from 'react'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@core/components/mui/Avatar'
import Image from 'next/image'
import dayjs from 'dayjs'
import { useTheme } from '@mui/material/styles'
import { mapChatToListItem } from '@/app/(dashboard)/consultation-desk/chat/_components/shared'

const InputChatCard = ({ chatData, onClick }) => {
  const theme = useTheme()
  // chatData가 없으면 기본값 사용
  const data = chatData ? mapChatToListItem(chatData) : null

  // 데이터 구조에 맞춰 매핑
  const customerName = data.customerName || '알 수 없음'
  const brandName = data.brandName || '-'
  const categoryName = data.categoryName || '분류 없음'
  const lastMessageTime = data.lastMessageTime || data.requestTime
  const avatarUrl = data.avatarUrl
  const avatarText = brandName?.charAt(0)

  // ratingAverage 처리: 숫자로 변환하고 유효성 검사
  const ratingAverageNum =
    data?.ratingAverage !== undefined && data?.ratingAverage !== null ? Number(data.ratingAverage) : null
  const isValidRating = ratingAverageNum !== null && !isNaN(ratingAverageNum)

  // 조건: 3점 이상일 경우 안보여줌, 1-2점일 경우 노란색, 0점일 경우 빨간색
  let hasAlert = false
  let alertColor = undefined

  if (isValidRating) {
    if (ratingAverageNum === 0) {
      hasAlert = true
      alertColor = 'error'
    } else if (ratingAverageNum === 1 || ratingAverageNum === 2) {
      hasAlert = true
      alertColor = 'warning'
    }
    // 3점 이상은 hasAlert = false, alertColor = undefined (표시 안 함)
  }

  // 날짜/시간 포맷팅
  const dateStr = lastMessageTime ? dayjs(lastMessageTime).format('YYYY-MM-DD') : ''
  const timeStr = lastMessageTime ? dayjs(lastMessageTime).format('HH:mm') : ''

  // lastMessageTime 기준 테두리 색상 결정
  const getBorderColor = () => {
    if (!lastMessageTime) return '#e0e0e0'

    const now = dayjs()
    const messageTime = dayjs(lastMessageTime)
    const diffMinutes = now.diff(messageTime, 'minute')

    if (diffMinutes <= 5) {
      return 'success.main'
    } else if (diffMinutes < 10) {
      return 'warning.main'
    } else {
      return 'error.main'
    }
  }

  const borderColor = getBorderColor()

  // 클릭 상태 관리
  const [isClicked, setIsClicked] = useState(false)

  // channelName에 따른 아이콘 매핑
  const getChannelIcon = channelName => {
    const iconMap = {
      MAIL: '/images/icon/email_icon.svg',
      KAKAO_TALK: '/images/icon/kakao_counsel_icon.svg',
      NAVER_TALK: '/images/icon/naver_talk_icon.svg',
      WEB_CHAT: '/images/icon/webchat_icon.svg'
    }
    return iconMap[channelName] || null
  }
  const channelIcon = getChannelIcon(data.channelName)

  // 배경색 결정 (클릭 시)
  const getBackgroundColor = () => {
    if (!isClicked || !lastMessageTime) return undefined

    const now = dayjs()
    const messageTime = dayjs(lastMessageTime)
    const diffMinutes = now.diff(messageTime, 'minute')

    if (diffMinutes <= 5) {
      return 'success.mainOpacity'
    } else if (diffMinutes < 10) {
      return 'warning.mainOpacity'
    } else {
      return 'error.mainOpacity'
    }
  }

  return (
    <Card
      onClick={() => {
        setIsClicked(!isClicked)
        onClick?.()
      }}
      sx={{
        width: '172px',
        height: '54px',
        boxShadow: 'none',
        border: `1px solid`,
        borderColor: borderColor,
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        px: '8px',
        cursor: 'pointer',
        backgroundColor: getBackgroundColor(),
        '&:hover': {
          borderWidth: '2px',
          borderColor: borderColor
        },
        transition: 'background-color 0.2s'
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
