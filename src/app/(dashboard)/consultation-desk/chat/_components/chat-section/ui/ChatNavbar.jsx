import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'

import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import api from '@/api/deskApi'
import { AlertTwc } from '@/components/dialog/AlertTwc'

import {
  getChannelIcon,
  useCounselEnd,
  mapStatusToLabel,
  STATUS_COLOR_MAP,
  formatPhoneNumber,
  formatConsultTime,
  RIGHT_MENU_VIEW
} from '../../shared'
import AssignAgentDialog from '../components/AssignAgentDialog'

const ChatNavbarButton = ({ icon, onClick, active = false }) => {
  return (
    <IconButton
      sx={{
        padding: '7px !important',
        '&:hover': {
          backgroundColor: 'primary.lighterOpacity'
        }
      }}
      onClick={onClick}
    >
      <i
        className={icon}
        style={{
          fontSize: '20px',
          color: active ? 'var(--mui-palette-primary-main)' : 'var(--mui-palette-secondary-main)'
        }}
      />
    </IconButton>
  )
}

const ChatNavbar = ({
  containerWidth,
  roomDetail = null,
  hasChatRoom = false,
  chatRoomId = null,
  selectedFromTabValue = null,
  selectedRightMenuView,
  onRightMenuItemClick,
  onChatRoomClosed,
  onAssignAgentSuccess
}) => {
  const currentAgentId = useSelector(state => state.userInfo?.info?.agentId)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownAnchorRef = useRef(null)
  const nameTextRef = useRef(null)
  const [isNameOverflowed, setIsNameOverflowed] = useState(false)
  const isWide = containerWidth >= 590
  const [assignAgentDialogOpen, setAssignAgentDialogOpen] = useState(false)
  const [assignAgentList, setAssignAgentList] = useState([])
  const [assignAgentLoading, setAssignAgentLoading] = useState(false)
  const { openCounselEndAlert, handleCounselEndConfirm, alertOpen, alertMessage, closeAlert } = useCounselEnd({
    chatRoomId,
    onChatRoomClosed
  })
  const selectedView = selectedRightMenuView ?? null

  // 채팅방이 있을 때 오른쪽 메뉴 디폴트: 고객 정보
  useEffect(() => {
    if (selectedRightMenuView == null && onRightMenuItemClick) {
      onRightMenuItemClick(RIGHT_MENU_VIEW.CUSTOMER_INFO, { chatRoomId, roomDetail })
    }
  }, [hasChatRoom, chatRoomId, selectedRightMenuView, onRightMenuItemClick, roomDetail])

  const customer = roomDetail?.customer ?? {}
  const customerName = customer.name ?? ''
  const userKey = customer.userKey ?? ''
  const customerPhone = formatPhoneNumber(customer.phoneNumber ?? '')
  const channelName = roomDetail?.moduleChannel?.channelName?.code ?? roomDetail?.moduleChannel?.channelName ?? ''
  const channelIcon = hasChatRoom ? getChannelIcon(channelName) || null : null
  // TAKE_OVER_ROOM일 때: 후처리 탭에서 보거나, 내가 배정/이관 보낸 경우(room.agent !== 나) → 헤더에 '후처리'로 표시
  const rawStatus = roomDetail?.status
  const isTakeOverRoom = rawStatus === 'TAKE_OVER_ROOM'
  const roomAgentId = roomDetail?.agent?.id
  const isMyAssignOrTransferAway =
    roomAgentId != null && currentAgentId != null && Number(roomAgentId) !== Number(currentAgentId)
  const isTakeOverAsSummary = isTakeOverRoom && (selectedFromTabValue === 'SUMMARY_WAITING' || isMyAssignOrTransferAway)
  const displayStatus = isTakeOverAsSummary ? 'SUMMARY_WAITING' : rawStatus
  const statusLabel = displayStatus != null ? (mapStatusToLabel(displayStatus) ?? displayStatus) : ''
  const statusColor = (displayStatus != null && STATUS_COLOR_MAP[displayStatus]) || 'text.secondary'
  const consultTime = formatConsultTime(roomDetail?.createDate ?? roomDetail?.requestTime ?? '')
  const displayName = customerName || userKey || '-'
  // AI FAQ 어시스턴트: 내가 상담중인 건(ACTIVE + room.agent === 나)일 때만 노출
  const isMyActiveConsult =
    hasChatRoom &&
    rawStatus === 'ACTIVE' &&
    roomAgentId != null &&
    currentAgentId != null &&
    Number(roomAgentId) === Number(currentAgentId)

  const isMyChatRoom =
    hasChatRoom && roomAgentId != null && currentAgentId != null && Number(roomAgentId) === Number(currentAgentId)

  // 후처리(SUMMARY_WAITING) 상태면 담당자 배정 버튼 숨김
  const isSummaryWaiting = displayStatus === 'SUMMARY_WAITING'

  // 고객 이름 오버플로우 체크
  useEffect(() => {
    if (!hasChatRoom) {
      setIsNameOverflowed(false)
      return
    }
    const el = nameTextRef.current
    if (!el) return
    const checkOverflow = () => {
      setIsNameOverflowed(el.scrollWidth > el.clientWidth)
    }
    checkOverflow()
    const ro = new ResizeObserver(() => checkOverflow())
    ro.observe(el)
    return () => ro.disconnect()
  }, [hasChatRoom, displayName])

  //* 상담사 배정 버튼 - 클릭 시 담당자 리스트 조회 API 호출
  const assignAgentHandler = () => {
    const brandId = roomDetail?.brand?.id
    if (brandId == null) {
      setAssignAgentList([])
      setAssignAgentDialogOpen(true)
      return
    }
    setAssignAgentLoading(true)
    setAssignAgentDialogOpen(true)
    const exceptAgentIds = currentAgentId != null ? Number(currentAgentId) : []
    api
      .chatRoomTab()
      .getCanAssignAgentList({ brandId, sendData: { exceptAgentIds } })
      .then(res => {
        const raw = res?.data
        const list = raw?.data ?? raw?.content ?? (Array.isArray(raw) ? raw : [])
        setAssignAgentList(Array.isArray(list) ? list : [])
      })
      .catch(() => setAssignAgentList([]))
      .finally(() => setAssignAgentLoading(false))
  }

  // 상담 종료 버튼 (공통 훅 사용, 메뉴 닫은 뒤 알림 오픈)
  const counselEndHandler = () => {
    openCounselEndAlert({ beforeOpen: () => setDropdownOpen(false) })
  }

  const handleRightMenuClick = view => {
    const payload = { chatRoomId, roomDetail }
    onRightMenuItemClick?.(view, payload)
    setDropdownOpen(false)
  }

  return (
    <Box
      sx={{
        display: 'flex',
        height: '62px',
        backgroundColor: 'white',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingLeft: '20px'
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            backgroundColor: 'customColors.chatBg',
            width: '38px',
            height: '38px',
            border: '1px solid',
            borderColor: 'divider'
          }}
        >
          {channelIcon ? (
            <Box component='img' src={channelIcon} alt={channelName} sx={{ width: '38px', height: '38px' }} />
          ) : (
            <i
              className='tabler-message-dots'
              style={{ fontSize: '18px', color: 'var(--mui-palette-text-secondary)' }}
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', p: 1 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              minWidth: 0,
              maxWidth: '293px',
              overflow: 'hidden'
            }}
          >
            {hasChatRoom ? (
              <>
                <Tooltip title={isNameOverflowed ? displayName : ''} arrow disableHoverListener={!isNameOverflowed}>
                  <Typography
                    ref={nameTextRef}
                    variant='body1Medium'
                    color='text.main'
                    sx={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      minWidth: 0
                    }}
                  >
                    {displayName}
                  </Typography>
                </Tooltip>
                {customerPhone && (
                  <Chip
                    label={customerPhone}
                    sx={{
                      backgroundColor: 'text.lighterOpacity',
                      m: 0,
                      p: 0,
                      minHeight: 0,
                      height: 'auto',
                      '& .MuiChip-label': {
                        p: 0,
                        px: '10px',
                        py: '2px'
                      }
                    }}
                  />
                )}
              </>
            ) : (
              <Typography variant='body2' color='text.subtitle'>
                선택된 상담이 없습니다.
              </Typography>
            )}
          </Box>
          {hasChatRoom && (statusLabel || consultTime) && (
            <div className='flex items-center gap-2'>
              {statusLabel && (
                <Typography variant='body2Medium' color={statusColor}>
                  {statusLabel}
                </Typography>
              )}
              {consultTime && (
                <Typography variant='body2' color='text.subtitle'>
                  ({consultTime})
                </Typography>
              )}
            </div>
          )}
        </Box>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', p: '14px' }}>
        {/* 1. narrow + 챗룸 미선택: dot 아이콘, 메뉴는 고객정보/상품검색/상담템플릿/개인템플릿 */}
        {/* 2. narrow + 챗룸 선택: dot 아이콘, 메뉴는 전부 */}
        {!isWide && (
          <>
            <IconButton
              ref={dropdownAnchorRef}
              sx={{
                padding: '7px !important',
                backgroundColor: dropdownOpen ? 'primary.lighterOpacity' : 'transparent',
                '&:hover': {
                  backgroundColor: dropdownOpen ? 'primary.lighterOpacity' : 'action.hover'
                }
              }}
              onClick={() => setDropdownOpen(prev => !prev)}
            >
              <i
                className='tabler-dots-vertical'
                style={{
                  fontSize: '20px',
                  color: dropdownOpen ? 'var(--mui-palette-primary-main)' : 'var(--mui-palette-secondary-main)'
                }}
              />
            </IconButton>
            <Menu
              anchorEl={dropdownAnchorRef.current}
              open={dropdownOpen}
              onClose={() => setDropdownOpen(false)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              {hasChatRoom ? (
                <div>
                  <MenuItem
                    selected={selectedView === RIGHT_MENU_VIEW.CUSTOMER_INFO}
                    onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.CUSTOMER_INFO)}
                  >
                    고객 정보
                  </MenuItem>
                  <MenuItem
                    selected={selectedView === RIGHT_MENU_VIEW.ORDER_INFO}
                    onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.ORDER_INFO)}
                  >
                    주문 정보
                  </MenuItem>
                  <MenuItem
                    selected={selectedView === RIGHT_MENU_VIEW.PRODUCT_SEARCH}
                    onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.PRODUCT_SEARCH)}
                  >
                    상품 검색
                  </MenuItem>
                  {isMyActiveConsult && (
                    <MenuItem
                      selected={selectedView === RIGHT_MENU_VIEW.AI_FAQ_ASSISTANT}
                      onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.AI_FAQ_ASSISTANT)}
                    >
                      AI FAQ 어시스턴트
                    </MenuItem>
                  )}
                  <MenuItem
                    selected={selectedView === RIGHT_MENU_VIEW.COUNSEL_TEMPLATE}
                    onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.COUNSEL_TEMPLATE)}
                  >
                    상담 템플릿
                  </MenuItem>
                  <MenuItem
                    selected={selectedView === RIGHT_MENU_VIEW.PERSONAL_TEMPLATE}
                    onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.PERSONAL_TEMPLATE)}
                  >
                    개인 템플릿
                  </MenuItem>
                  <MenuItem
                    selected={selectedView === RIGHT_MENU_VIEW.COUNSEL_HISTORY}
                    onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.COUNSEL_HISTORY)}
                  >
                    상담 내역
                  </MenuItem>
                  {!isSummaryWaiting && (
                    <>
                      <Divider variant='middle' flexItem sx={{ alignSelf: 'center', height: 'auto', mx: 4 }} />
                      <MenuItem onClick={assignAgentHandler}>담당자 배정</MenuItem>
                      <MenuItem onClick={counselEndHandler}>상담 종료</MenuItem>
                    </>
                  )}
                </div>
              ) : (
                <div>
                  <MenuItem
                    selected={selectedView === RIGHT_MENU_VIEW.CUSTOMER_INFO}
                    onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.CUSTOMER_INFO)}
                  >
                    고객 정보
                  </MenuItem>
                  <MenuItem
                    selected={selectedView === RIGHT_MENU_VIEW.PRODUCT_SEARCH}
                    onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.PRODUCT_SEARCH)}
                  >
                    상품 검색
                  </MenuItem>
                  <MenuItem
                    selected={selectedView === RIGHT_MENU_VIEW.COUNSEL_TEMPLATE}
                    onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.COUNSEL_TEMPLATE)}
                  >
                    상담 템플릿
                  </MenuItem>
                  <MenuItem
                    selected={selectedView === RIGHT_MENU_VIEW.PERSONAL_TEMPLATE}
                    onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.PERSONAL_TEMPLATE)}
                  >
                    개인 템플릿
                  </MenuItem>
                </div>
              )}
            </Menu>
          </>
        )}
        {/* 3. wide + 챗룸 미선택: 버튼 4개만, dot 아이콘 없음 */}
        {isWide && !hasChatRoom && (
          <>
            <ChatNavbarButton
              icon='tabler-user'
              active={selectedView === RIGHT_MENU_VIEW.CUSTOMER_INFO}
              onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.CUSTOMER_INFO)}
            />
            <ChatNavbarButton
              icon='tabler-file-search'
              active={selectedView === RIGHT_MENU_VIEW.PRODUCT_SEARCH}
              onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.PRODUCT_SEARCH)}
            />
            <ChatNavbarButton
              icon='tabler-bookmark'
              active={selectedView === RIGHT_MENU_VIEW.COUNSEL_TEMPLATE}
              onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.COUNSEL_TEMPLATE)}
            />
            <ChatNavbarButton
              icon='tabler-star'
              active={selectedView === RIGHT_MENU_VIEW.PERSONAL_TEMPLATE}
              onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.PERSONAL_TEMPLATE)}
            />
          </>
        )}
        {/* 4. wide + 챗룸 선택: 버튼 7개 + Divider + dot 아이콘, 메뉴는 담당자 배정/상담 종료 */}
        {isWide && hasChatRoom && (
          <>
            <ChatNavbarButton
              icon='tabler-user'
              active={selectedView === RIGHT_MENU_VIEW.CUSTOMER_INFO}
              onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.CUSTOMER_INFO)}
            />
            <ChatNavbarButton
              icon='tabler-shopping-cart'
              active={selectedView === RIGHT_MENU_VIEW.ORDER_INFO}
              onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.ORDER_INFO)}
            />
            <ChatNavbarButton
              icon='tabler-file-search'
              active={selectedView === RIGHT_MENU_VIEW.PRODUCT_SEARCH}
              onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.PRODUCT_SEARCH)}
            />
            {isMyActiveConsult && (
              <ChatNavbarButton
                icon='tabler-file-ai'
                active={selectedView === RIGHT_MENU_VIEW.AI_FAQ_ASSISTANT}
                onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.AI_FAQ_ASSISTANT)}
              />
            )}
            <ChatNavbarButton
              icon='tabler-bookmark'
              active={selectedView === RIGHT_MENU_VIEW.COUNSEL_TEMPLATE}
              onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.COUNSEL_TEMPLATE)}
            />
            <ChatNavbarButton
              icon='tabler-star'
              active={selectedView === RIGHT_MENU_VIEW.PERSONAL_TEMPLATE}
              onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.PERSONAL_TEMPLATE)}
            />
            <ChatNavbarButton
              icon='tabler-history'
              active={selectedView === RIGHT_MENU_VIEW.COUNSEL_HISTORY}
              onClick={() => handleRightMenuClick(RIGHT_MENU_VIEW.COUNSEL_HISTORY)}
            />
            {!isSummaryWaiting && (
              <>
                <Divider orientation='vertical' variant='middle' flexItem />
                <IconButton
                  ref={dropdownAnchorRef}
                  sx={{
                    padding: '7px !important',
                    backgroundColor: dropdownOpen ? 'primary.lighterOpacity' : 'transparent',
                    '&:hover': {
                      backgroundColor: dropdownOpen ? 'primary.lighterOpacity' : 'action.hover'
                    }
                  }}
                  onClick={() => setDropdownOpen(prev => !prev)}
                >
                  <i
                    className='tabler-dots-vertical'
                    style={{
                      fontSize: '20px',
                      color: dropdownOpen ? 'var(--mui-palette-primary-main)' : 'var(--mui-palette-secondary-main)'
                    }}
                  />
                </IconButton>

                <Menu
                  anchorEl={dropdownAnchorRef.current}
                  open={dropdownOpen}
                  onClose={() => setDropdownOpen(false)}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                  <MenuItem onClick={assignAgentHandler}>담당자 배정</MenuItem>
                  <MenuItem onClick={counselEndHandler}>상담 종료</MenuItem>
                </Menu>
              </>
            )}
          </>
        )}
      </Box>
      <AssignAgentDialog
        open={assignAgentDialogOpen}
        onClose={() => setAssignAgentDialogOpen(false)}
        agentList={assignAgentList}
        loading={assignAgentLoading}
        chatRoomId={chatRoomId}
        currentAgentId={currentAgentId}
        onSuccess={onAssignAgentSuccess}
      />
      <AlertTwc
        title={alertMessage?.title}
        message={alertMessage?.message}
        isOpen={alertOpen}
        useCancel={alertMessage?.useCancel}
        setButton={alertMessage?.setButton}
        onClose={closeAlert}
        callbackAlertEvent={handleCounselEndConfirm}
      />
    </Box>
  )
}

export default ChatNavbar
