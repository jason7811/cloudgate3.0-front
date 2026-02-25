import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { Box, useTheme } from '@mui/material'
import Typography from '@mui/material/Typography'
import Avatar from '@core/components/mui/Avatar'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Tooltip from '@mui/material/Tooltip'
import dateFormatters from '@/utils/formatters/dateFormatter'
import {
  useCounselEnd,
  useCounselHoldToggle,
  getChannelIcon,
  getDisplayMessageSegments,
  getPreviewMediaType,
  getRatingAlert
} from '../../shared'
import { AlertTwc } from '@/components/dialog/AlertTwc'

const ChatCard = ({ data, isSelected, onClick, onChatRoomClosed, onHoldToggled, onOpenTransferDialog }) => {
  const theme = useTheme()
  const currentAgentId = useSelector(state => state.userInfo?.info?.agentId)
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)
  const chatRoomId = data?.id ?? data?.chatRoomId ?? null
  const { openCounselEndAlert, handleCounselEndConfirm, alertOpen, alertMessage, closeAlert } = useCounselEnd({
    chatRoomId,
    onChatRoomClosed
  })
  const {
    openPauseAlert,
    handleConfirm: handleHoldConfirm,
    alertOpen: holdAlertOpen,
    alertMessage: holdAlertMessage,
    closeAlert: closeHoldAlert
  } = useCounselHoldToggle({
    chatRoomId,
    onSuccess: () => onHoldToggled?.(chatRoomId)
  })

  // selector를 통해 변환된 데이터 사용
  const cardData = data

  // selector 데이터 구조에 맞춰 매핑
  const brandName = cardData.brandName || '-'
  const timeAgo = cardData.relativeTime || cardData.timeAgo || ''
  const userName = cardData.customerName || cardData.userName || '고객'
  const category = cardData.categoryName || cardData.category || ''
  const rawMessage = cardData.previewText || cardData.message || '메시지가 없습니다.'
  const previewMedia = getPreviewMediaType(rawMessage, cardData.lastMessageType)
  const messageSegments = getDisplayMessageSegments(rawMessage)
  const timestamp = cardData.lastMessageTime || cardData.requestTime || cardData.timestamp || ''
  const status = cardData.statusLabel || cardData.status || '대기중'

  const currentId = currentAgentId != null ? String(currentAgentId) : null
  const isMyActiveConsult = status === '상담중' && currentId != null && String(cardData.agentId ?? '') === currentId
  const hasTransferAgents = cardData.beforeAgent || cardData.afterAgent
  const isTransferType = hasTransferAgents
  const isTakeOverReceived = isTransferType && currentId && String(cardData.takeOverToAgentId) === currentId
  const isTakeOverSent = isTransferType && currentId && String(cardData.takeOverFromAgentId) === currentId

  // beforeAgent/afterAgent 둘 중 하나만 존재. 있으면 (From)/(To)로 표시, 둘 다 없을 때만 (상담사)
  const hasBefore = Boolean(cardData.beforeAgent)
  const hasAfter = Boolean(cardData.afterAgent)
  const consultantLabel = hasAfter ? '(To)' : hasBefore ? '(From)' : '(상담사)'
  const consultant = hasAfter
    ? (cardData.afterAgent?.name ?? cardData.takeOverToName ?? '')
    : hasBefore
      ? (cardData.beforeAgent?.name ?? cardData.takeOverFromName ?? '')
      : cardData.agentName || cardData.consultant || ''

  const hasNotification = cardData.hasNewMessage || cardData.hasNotification || false
  const { hasAlert, alertColor } = getRatingAlert(cardData.ratingAverage)
  const avatarUrl = cardData.avatarUrl
  const avatarText = brandName?.charAt(0)
  const channelIcon = getChannelIcon(cardData.channelName)

  // 상태값에 따른 Chip 스타일 설정 (할당 / 대기중 분리)
  const getStatusChipStyle = statusLabel => {
    const statusMap = {
      할당: {
        backgroundColor: 'secondary.main',
        color: 'common.white'
      },
      대기중: {
        backgroundColor: 'text.lighterOpacity',
        color: 'text.secondary'
      },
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
      }
    }
    return (
      statusMap[statusLabel] || {
        backgroundColor: 'text.lighterOpacity',
        color: 'text.secondary'
      }
    )
  }

  const displayStatus = status
  const displayStatusChipStyle = getStatusChipStyle(displayStatus)

  // 메뉴 열기/닫기 핸들러
  const handleMenuClick = event => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  // 상태 변경 핸들러 (채팅방 선택과 분리: 메뉴 클릭만 처리)
  const handleStatusChange = (e, newStatus) => {
    if (e) {
      e.stopPropagation()
      e.preventDefault()
    }
    if (newStatus === '상담이관') {
      handleMenuClose()
      onOpenTransferDialog?.({
        chatRoomId,
        brandId: cardData.brandId ?? cardData.brand?.id,
        agentId: cardData.agentId
      })
      return
    }
    if (newStatus === '상담종료') {
      openCounselEndAlert({ beforeOpen: handleMenuClose })
      return
    }
    if (newStatus === '상담보류') {
      handleMenuClose()
      openPauseAlert()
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
                {isMyActiveConsult && (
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
                      onClick={e => e.stopPropagation()}
                      anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'right'
                      }}
                      transformOrigin={{
                        vertical: 'top',
                        horizontal: 'right'
                      }}
                    >
                      <MenuItem onClick={e => handleStatusChange(e, '상담이관')}>상담 이관</MenuItem>
                      <MenuItem onClick={e => handleStatusChange(e, '상담보류')}>상담 보류</MenuItem>
                      <MenuItem onClick={e => handleStatusChange(e, '상담종료')}>상담 종료</MenuItem>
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

                {/* 세 번째 줄: 메시지 미리보기 (이미지/동영상이면 아이콘+라벨) */}
                <Typography
                  variant='body2'
                  color='text.primary'
                  sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5
                  }}
                >
                  {previewMedia?.type === 'image' && (
                    <>
                      <i className='tabler-photo' style={{ fontSize: 14, flexShrink: 0 }} />
                      <span>이미지</span>
                    </>
                  )}
                  {previewMedia?.type === 'video' && (
                    <>
                      <i className='tabler-video' style={{ fontSize: 14, flexShrink: 0 }} />
                      <span>동영상</span>
                    </>
                  )}
                  {!previewMedia &&
                    messageSegments.map((seg, i) =>
                      seg.bold ? (
                        <Typography
                          component='span'
                          key={i}
                          variant='body2'
                          color='text.primary'
                          sx={{ fontWeight: 700 }}
                        >
                          {seg.text}
                        </Typography>
                      ) : (
                        seg.text
                      )
                    )}
                </Typography>
              </Box>

              {/* 네 번째 줄: 상담원 및 타임스탬프 (이관: 받은 건 fromName, 보낸 건 toName) */}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                {consultant && (
                  <Typography variant='mini' color='text.subtitle'>
                    {consultantLabel}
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
      <AlertTwc
        title={holdAlertMessage?.title}
        message={holdAlertMessage?.message}
        isOpen={holdAlertOpen}
        useCancel={holdAlertMessage?.useCancel}
        setButton={holdAlertMessage?.setButton}
        onClose={closeHoldAlert}
        callbackAlertEvent={handleHoldConfirm}
      />
    </>
  )
}

export default ChatCard
