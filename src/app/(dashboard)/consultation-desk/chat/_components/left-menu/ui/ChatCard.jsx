import React, { useState } from 'react'
import { Box, useTheme } from '@mui/material'
import Typography from '@mui/material/Typography'
import Avatar from '@core/components/mui/Avatar'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Tooltip from '@mui/material/Tooltip'
import dateFormatters from '@/utils/formatters/dateFormatter'
import { useCounselEnd } from '../../shared/hooks/useCounselEnd'
import { AlertTwc } from '@/components/dialog/AlertTwc'

/** API가 JSON 문자열(예: '{"text":"..."}')로 올 수 있음 → 표시용 문자열로 변환 */
function toDisplayMessage(raw) {
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw)
      if (typeof parsed === 'object' && parsed !== null && 'text' in parsed) return String(parsed.text)
    } catch {
      // ignore
    }
    return raw
  }
  if (typeof raw === 'object' && raw !== null && 'text' in raw) return String(raw.text)
  return String(raw ?? '')
}

const ChatCard = ({ data, isSelected, onClick, onChatRoomClosed }) => {
  const theme = useTheme()
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)
  const chatRoomId = data?.id ?? data?.chatRoomId ?? null
  const { openCounselEndAlert, handleCounselEndConfirm, alertOpen, alertMessage, closeAlert } = useCounselEnd({
    chatRoomId,
    onChatRoomClosed
  })

  // selector를 통해 변환된 데이터 사용
  const cardData = data

  // selector 데이터 구조에 맞춰 매핑
  const brandName = cardData.brandName || '-'
  const timeAgo = cardData.relativeTime || cardData.timeAgo || ''
  const userName = cardData.customerName || cardData.userName || '고객'
  const category = cardData.categoryName || cardData.category || ''
  const rawMessage = cardData.previewText || cardData.message || '메시지가 없습니다.'
  const message = toDisplayMessage(rawMessage)
  const consultant = cardData.agentName || cardData.consultant || ''
  const timestamp = cardData.lastMessageTime || cardData.requestTime || cardData.timestamp || ''
  const status = cardData.statusLabel || cardData.status || '대기중'
  const hasNotification = cardData.hasNewMessage || cardData.hasNotification || false
  // ratingAverage 처리: 숫자로 변환하고 유효성 검사
  const ratingAverageNum =
    cardData.ratingAverage !== undefined && cardData.ratingAverage !== null ? Number(cardData.ratingAverage) : null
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
  const avatarUrl = cardData.avatarUrl
  const avatarText = brandName?.charAt(0)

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
  const channelIcon = getChannelIcon(cardData.channelName)

  // 상태값에 따른 Chip 스타일 설정
  const getStatusChipStyle = statusLabel => {
    const statusMap = {
      상담중: {
        backgroundColor: 'primary.main',
        color: 'common.white'
      },
      보류중: {
        backgroundColor: 'info.main',
        color: 'common.white'
      },
      후처리: {
        backgroundColor: 'warning.main',
        color: 'common.white'
      },
      완료: {
        backgroundColor: 'success.main',
        color: 'common.white'
      },
      이관: {
        backgroundColor: 'primary.lightOpacity',
        color: 'primary.main'
      },
      대기중: {
        backgroundColor: 'text.lighterOpacity',
        color: 'text.secondary'
      }
    }
    return (
      statusMap[statusLabel] || {
        backgroundColor: 'text.lighterOpacity',
        color: 'text.secondary'
      }
    )
  }

  // 상태에 따라 표시 (할당은 대기중으로 표시, 상담중, 보류중, 후처리, 완료, 이관, 대기중)
  const displayStatus = status === '할당' ? '대기중' : status
  const displayStatusChipStyle = getStatusChipStyle(displayStatus)

  // 메뉴 열기/닫기 핸들러
  const handleMenuClick = event => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  // 상태 변경 핸들러
  const handleStatusChange = newStatus => {
    if (newStatus === '상담종료') {
      openCounselEndAlert({ beforeOpen: handleMenuClose })
      return
    }
    // TODO: 실제 상태 변경 로직 구현
    console.log('상태 변경:', newStatus)
    handleMenuClose()
  }

  return (
    <>
      <Box
        onClick={onClick}
        sx={{
          width: '100%',
          px: '12px',
          py: '10px',
          borderRadius: '6px',
          backgroundColor: isSelected ? 'primary.lightOpacity' : 'background.paper',
          cursor: 'pointer',
          '&:hover': {
            backgroundColor: isSelected ? 'primary.lightOpacity' : 'action.hover'
          },
          transition: 'background-color 0.2s',
          '&:active': {
            backgroundColor: 'primary.lightOpacity'
          }
        }}
      >
        <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {/* 왼쪽 섹션 - 아바타 및 상태 */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            {/* 아바타 */}
            <Box sx={{ position: 'relative' }}>
              <Avatar
                src={avatarUrl || undefined}
                sx={{
                  width: '38px',
                  height: '38px',
                  backgroundColor: avatarUrl ? 'transparent' : 'grey.200',
                  color: 'text.primary',
                  fontSize: '20px',
                  fontWeight: 600
                }}
              >
                {avatarUrl ? (
                  <Image src={avatarUrl} alt='avatar' width={38} height={38} />
                ) : (
                  <Typography variant='body2'>{avatarText}</Typography>
                )}
              </Avatar>
              {/* 채널 아이콘 */}
              {channelIcon && (
                <Box
                  component='img'
                  src={channelIcon}
                  alt={cardData.channelName}
                  sx={{
                    position: 'absolute',
                    bottom: '0px',
                    right: '0px',
                    width: '14px',
                    height: '14px',
                    borderRadius: '50%',
                    objectFit: 'cover'
                  }}
                />
              )}
              {/* 빨간색 알림 점 */}
              {hasNotification && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: '0px',
                    right: '0px',
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: 'error.main'
                  }}
                />
              )}
            </Box>
            {/* 상태 태그 */}
            <Chip
              label={displayStatus}
              size='small'
              sx={{
                width: '40px',
                height: '16px',
                fontSize: '10px',
                backgroundColor: displayStatusChipStyle.backgroundColor,
                color: displayStatusChipStyle.color,
                '& .MuiChip-label': {
                  px: '0px',
                  fontWeight: 600
                }
              }}
            />
          </Box>

          {/* 오른쪽 섹션 - 채팅 정보 */}
          <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {/* 첫 번째 줄: 지점명, 시간, 메뉴 */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <Typography
                variant='mini'
                color='error.main'
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {brandName}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                <Typography variant='mini' color='text.disabled'>
                  {timeAgo}
                </Typography>
                {status === '상담중' && (
                  <>
                    <IconButton
                      size='small'
                      onClick={e => {
                        e.stopPropagation()
                        handleMenuClick(e)
                      }}
                      sx={{
                        width: '20px',
                        height: '20px',
                        color: 'text.secondary',
                        p: 0
                      }}
                    >
                      <i className='tabler-menu-2' style={{ fontSize: '12px', color: 'secondary.main' }} />
                    </IconButton>
                    <Menu
                      anchorEl={anchorEl}
                      open={open}
                      onClose={handleMenuClose}
                      anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'right'
                      }}
                      transformOrigin={{
                        vertical: 'top',
                        horizontal: 'right'
                      }}
                    >
                      <MenuItem onClick={() => handleStatusChange('상담이관')}>상담 이관</MenuItem>
                      <MenuItem onClick={() => handleStatusChange('상담보류')}>상담 보류</MenuItem>
                      <MenuItem onClick={() => handleStatusChange('상담종료')}>상담 종료</MenuItem>
                    </Menu>
                  </>
                )}
              </Box>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {/* 두 번째 줄: 경고 아이콘, 이름 및 카테고리 */}
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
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
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 }}>
                    <Tooltip title={userName} arrow>
                      <Typography
                        variant='body2Medium'
                        color='text.primary'
                        sx={{
                          mt: '0.5px',
                          maxWidth: '75px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {userName}
                      </Typography>
                    </Tooltip>
                    {category && (
                      <Tooltip title={category} arrow>
                        <Typography
                          component='span'
                          color='text.subtitle'
                          variant='body2Medium'
                          sx={{
                            maxWidth: '100px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          [{category}]
                        </Typography>
                      </Tooltip>
                    )}
                  </Box>
                </Box>

                {/* 세 번째 줄: 메시지 미리보기 */}
                <Typography
                  variant='body2'
                  color='text.primary'
                  sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {message}
                </Typography>
              </Box>

              {/* 네 번째 줄: 상담원 및 타임스탬프 */}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                {consultant && (
                  <Typography variant='mini' color='text.subtitle'>
                    (상담원)
                    <Typography component='span' variant='mini' color='text.primary' sx={{ ml: '4px' }}>
                      {consultant}
                    </Typography>
                  </Typography>
                )}
                {timestamp &&
                  (() => {
                    const { date, time } = dateFormatters.dateTimeToObject(timestamp)
                    const formattedTimestamp = date && time ? `${date} ${time}` : timestamp
                    return (
                      <Typography
                        variant='mini'
                        color='text.disabled'
                        sx={{
                          flexShrink: 0
                        }}
                      >
                        {formattedTimestamp}
                      </Typography>
                    )
                  })()}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
      <AlertTwc
        title={alertMessage?.title}
        message={alertMessage?.message}
        isOpen={alertOpen}
        useCancel={alertMessage?.useCancel}
        setButton={alertMessage?.setButton}
        onClose={closeAlert}
        callbackAlertEvent={handleCounselEndConfirm}
      />
    </>
  )
}

export default ChatCard
