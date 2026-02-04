import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import { useRef, useState, useEffect } from 'react'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { getChannelIcon } from '../../shared/util'
import AssignAgentDialog from './AssignAgentDialog'
import api from '@/api/deskApi'
import { useCounselEnd } from '../../shared/hooks/useCounselEnd'
import { AlertTwc } from '@/components/dialog/AlertTwc'
import CounselExitSurveyDialog from '../../shared/ui/CounselExitSurveyDialog'

const STATUS_LABEL_MAP = {
  ASSIGN: '할당',
  ACTIVE: '상담중',
  HOLD: '보류중',
  SUMMARY_WAITING: '후처리',
  COMPLETED: '완료',
  TAKE_OVER_ROOM: '이관',
  WAITING: '대기중'
}

const STATUS_COLOR_MAP = {
  ACTIVE: 'success.main',
  HOLD: 'info.main',
  SUMMARY_WAITING: 'warning.main'
}

const formatConsultTime = dateStr => {
  if (!dateStr) return ''
  const s = String(dateStr).trim()
  if (!s) return ''
  return s.replace(/-/g, '.').slice(0, 16)
}

/** 전화번호 포맷: 11111111 → 010-1111-1111 (8자리면 010- 붙이고 중간에 -) */
const formatPhoneNumber = value => {
  if (value == null || value === '') return ''
  const digits = String(value).replace(/\D/g, '')
  if (digits.length === 8) return `010-${digits.slice(0, 4)}-${digits.slice(4)}`
  if (digits.length === 11 && digits.startsWith('010')) return `010-${digits.slice(3, 7)}-${digits.slice(7)}`
  return value
}

const ChatNavbarButton = ({ icon, onClick }) => {
  return (
    <IconButton sx={{ padding: '7px !important' }} onClick={onClick}>
      <i className={icon} style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }} />
    </IconButton>
  )
}

const ChatNavbar = ({
  containerWidth,
  roomDetail = null,
  hasChatRoom = false,
  chatRoomId = null,
  onChatRoomClosed
}) => {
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
  const [surveyDialogOpen, setSurveyDialogOpen] = useState(false)

  const customer = roomDetail?.customer ?? {}
  const customerName = customer.name ?? ''
  const userKey = customer.userKey ?? ''
  const customerPhone = formatPhoneNumber(customer.phoneNumber ?? '')
  const channelName = roomDetail?.moduleChannel?.channelName?.code ?? roomDetail?.moduleChannel?.channelName ?? ''
  const channelIcon = hasChatRoom ? getChannelIcon(channelName) || null : null
  const statusLabel = roomDetail?.status != null ? (STATUS_LABEL_MAP[roomDetail.status] ?? roomDetail.status) : ''
  const statusColor = (roomDetail?.status != null && STATUS_COLOR_MAP[roomDetail.status]) || 'text.secondary'
  const consultTime = formatConsultTime(roomDetail?.createDate ?? roomDetail?.requestTime ?? '')
  const displayName = customerName || userKey || '-'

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
    api
      .chatRoomTab()
      .getCanAssignAgentList({ brandId, sendData: {} })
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
                  <MenuItem onClick={() => {}}>고객 정보</MenuItem>
                  <MenuItem onClick={() => {}}>주문 정보</MenuItem>
                  <MenuItem onClick={() => {}}>상품 검색</MenuItem>
                  <MenuItem onClick={() => {}}>AI FAQ 어시스턴트</MenuItem>
                  <MenuItem onClick={() => {}}>상담 템플릿</MenuItem>
                  <MenuItem onClick={() => {}}>개인 템플릿</MenuItem>
                  <MenuItem onClick={() => {}}>상담 내역</MenuItem>
                  <Divider variant='middle' flexItem sx={{ alignSelf: 'center', height: 'auto', mx: 4 }} />
                  <MenuItem onClick={assignAgentHandler}>담당자 배정</MenuItem>
                  <MenuItem onClick={counselEndHandler}>상담 종료</MenuItem>
                </div>
              ) : (
                <div>
                  <MenuItem onClick={() => {}}>고객 정보</MenuItem>
                  <MenuItem onClick={() => {}}>상품 검색</MenuItem>
                  <MenuItem onClick={() => {}}>상담 템플릿</MenuItem>
                  <MenuItem onClick={() => {}}>개인 템플릿</MenuItem>
                </div>
              )}
            </Menu>
          </>
        )}
        {/* 3. wide + 챗룸 미선택: 버튼 4개만, dot 아이콘 없음 */}
        {isWide && !hasChatRoom && (
          <>
            <ChatNavbarButton icon='tabler-user' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-file-search' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-bookmark' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-star' onClick={() => {}} />
          </>
        )}
        {/* 4. wide + 챗룸 선택: 버튼 7개 + Divider + dot 아이콘, 메뉴는 담당자 배정/상담 종료 */}
        {isWide && hasChatRoom && (
          <>
            <ChatNavbarButton icon='tabler-user' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-shopping-cart' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-file-search' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-file-ai' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-bookmark' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-star' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-history' onClick={() => {}} />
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
      </Box>
      <AssignAgentDialog
        open={assignAgentDialogOpen}
        onClose={() => setAssignAgentDialogOpen(false)}
        agentList={assignAgentList}
        loading={assignAgentLoading}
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
