'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Box } from '@mui/material'
import Grid from '@mui/material/Grid2'
import LeftMenu from './_components/left-menu/LeftMenu'
import ChatSection from './_components/chat-section/ChatSection'
import Navbar from './_components/navbar/Navbar'
import RightMenu from './_components/right-menu/RightMenu'
import { commonLayoutClasses } from '@layouts/utils/layoutClasses'
import api from '@/api/deskApi'
import {
  RightMenuControllerProvider,
  useChatEvents,
  useRightMenuController
} from '@/app/(dashboard)/consultation-desk/chat/_components/shared'
import TransferCounselDialog from '@/app/(dashboard)/consultation-desk/chat/_components/chat-section/components/TransferCounselDialog'
import { useBrandSocketHandler } from '@/app/(dashboard)/consultation-desk/chat/_components/shared/hooks/useBrandSocketHandler'
import { AlertTwc, useAlert } from '@/components/dialog/AlertTwc'
import { setDisplayingChatRoomId, setCurrentChatRoomId, setAgentId, setWorkPlaceId } from '@/store/chatSlice'
import { subscribe, unsubscribe } from '@/socket'

/** Provider 내부에서만 사용. openView 호출로 RightMenu와 Navbar 선택 상태 동기화 */
function ChatSectionWithRightMenuController({ chatRoomId, ...rest }) {
  const { openView, selectedView } = useRightMenuController()

  const handleRightMenuItemClick = useCallback(
    (view, payload) => {
      if (!view) return
      const data = payload ?? { chatRoomId }
      openView?.(view, data)
      console.log('[RightMenu] 선택 메뉴: ', { selectedMenu: view })
      console.log('[RightMenu] data: ', data)
    },
    [openView, chatRoomId]
  )

  return (
    <ChatSection
      {...rest}
      chatRoomId={chatRoomId}
      onRightMenuItemClick={handleRightMenuItemClick}
      selectedRightMenuView={selectedView}
    />
  )
}

export default function ChatConsultationDeskPage() {
  const dispatch = useDispatch()
  const agentId = useSelector(state => state.userInfo?.info?.agentId)
  const workPlaceId = useSelector(state => state.workplaceSlice?.authority?.workplace?.id)

  // UI 상태
  const [rightMenuWidth, setRightMenuWidth] = useState(425)
  const [roomDetail, setRoomDetail] = useState(null)
  const isResizing = useRef(false)
  const contentBoxRef = useRef(null)

  // 채팅 관련 상태
  const [waitingChats, setWaitingChats] = useState([])
  const [allTabRefreshTrigger, setAllTabRefreshTrigger] = useState(0)
  const allTabRefreshTimeoutRef = useRef(null)
  const [roomDetailRefreshTrigger, setRoomDetailRefreshTrigger] = useState(0)
  const [selectedFromTabValue, setSelectedFromTabValue] = useState(null)
  const [takeOverPayload, setTakeOverPayload] = useState(null)
  const [transferDialogOpen, setTransferDialogOpen] = useState(false)
  const [transferDialogPayload, setTransferDialogPayload] = useState(null)
  const leftMenuApplyDeltaRef = useRef(null)
  const subscriptionKeyRef = useRef(null)

  // 이벤트 관리
  const {
    optimisticChatStartRoomId,
    selectedChatRoomId,
    closedChatRoomId,
    holdToggleEvent,
    setOptimisticChatStartRoomId,
    setSelectedChatRoomId,
    setClosedChatRoomId,
    handleHoldToggled,
    handleHoldToggleHandled,
    handleOptimisticChatStartApplied
  } = useChatEvents()
  const { alertOpen, alertMessage, showAlert, closeAlert } = useAlert()

  // Redux 동기화
  useEffect(() => {
    dispatch(setDisplayingChatRoomId(selectedChatRoomId))
    dispatch(setCurrentChatRoomId(selectedChatRoomId))
  }, [selectedChatRoomId, dispatch])
  useEffect(() => {
    dispatch(setAgentId(agentId ?? null))
  }, [agentId, dispatch])
  useEffect(() => {
    dispatch(setWorkPlaceId(workPlaceId || null))
  }, [workPlaceId, dispatch])

  // 브랜드 구독 소켓 핸들러 (현재 방 상태 변경 시 ChatNavbar용 roomDetail 갱신 트리거 전달)
  const handleBrandMessage = useBrandSocketHandler({
    leftMenuDelta: leftMenuApplyDeltaRef.current,
    waitingChats,
    setWaitingChats,
    setAllTabRefreshTrigger,
    allTabRefreshTimeoutRef,
    selectedChatRoomId,
    onCurrentRoomStatusUpdate: () => setRoomDetailRefreshTrigger(t => t + 1)
  })

  useEffect(() => {
    if (!workPlaceId) return
    const subscriptionKey = `operation-brandSubscribeUrl-${workPlaceId}`
    subscriptionKeyRef.current = subscriptionKey
    subscribe(`/api/subscribe/desk/${workPlaceId}`, handleBrandMessage, subscriptionKey)
    return () => {
      unsubscribe(subscriptionKey)
      subscriptionKeyRef.current = null
    }
  }, [workPlaceId, handleBrandMessage])

  useEffect(() => {
    return () => {
      if (allTabRefreshTimeoutRef.current) clearTimeout(allTabRefreshTimeoutRef.current)
    }
  }, [])

  // Navbar용 대기중 채팅 리스트: getWaitingStatus API로 별도 조회 (LeftMenu 전체 탭과 분리)
  useEffect(() => {
    api
      .waitingQue()
      .getWaitingStatus({ sendData: {} })
      .then(res => {
        // waiting-status 응답: { code, message, data: { totalPages, chatRooms: [...], ... } }
        const raw = res?.data
        const list =
          raw?.data?.chatRooms ?? raw?.data ?? raw?.content ?? raw?.chatRooms ?? (Array.isArray(raw) ? raw : [])
        const arr = Array.isArray(list) ? list : []
        setWaitingChats(arr)
      })
      .catch(() => setWaitingChats([]))
  }, [])

  //* Navbar 대기열 클릭: 채팅만 선택하고 ChatSection에 보여줌 (pick은 하지 않음)
  const handleWaitingChatSelect = useCallback(chatRoomId => {
    setSelectedChatRoomId(chatRoomId)
    setSelectedFromTabValue('WAITING')
  }, [])

  //* LeftMenu에서 채팅 카드 클릭 시 선택 + 탭 값 저장
  const handleSelectChatRoom = useCallback((chatRoomId, tabValue) => {
    setSelectedChatRoomId(chatRoomId)
    setSelectedFromTabValue(tabValue ?? null)
  }, [])

  //* 상담 시작하기 버튼 클릭: pickChatRoom 호출 후 상담중으로 전환
  const handleConfirmStartConsult = useCallback(
    chatRoomId => {
      const selectRoom = () => {
        setOptimisticChatStartRoomId(chatRoomId)
        setSelectedChatRoomId(chatRoomId)
      }
      if (agentId != null && chatRoomId != null) {
        api
          .board()
          .pickChatRoom({ sendData: { agentId: Number(agentId), chatRoomId: Number(chatRoomId) } })
          .then(res => {
            const body = res?.data
            // code -1040: 자동배분 설정 등으로 pick 불가 시 메시지만 표시하고 상태 업데이트 하지 않음
            if (body?.code === -1040) {
              showAlert({ message: body?.message ?? '' })
              return
            }
            setWaitingChats(prev =>
              prev.filter(c => c.chatRoomId != null && String(c.chatRoomId) !== String(chatRoomId))
            )
            selectRoom()
            setSelectedFromTabValue('ACTIVE')
            setRoomDetailRefreshTrigger(t => t + 1)
            setAllTabRefreshTrigger(t => t + 1)
          })
          .catch(() => {})
      } else {
        selectRoom()
      }
    },
    [agentId, showAlert]
  )

  //* RightMenu 메뉴 클릭 시 선택 + 탭 값 저장
  const LEFTMENU_WIDTH = 360 // LeftMenu 너비
  const LEFTMENU_GAP = 15 // LeftMenu와 ChatSection 사이 gap
  const RESIZER_WIDTH = 15 // Resizer 너비
  const CHATSECTION_MIN_WIDTH = 425 // ChatSection 최소 너비
  const RIGHTMENU_MIN_WIDTH = 425 // RightMenu 최소 너비

  // Resizer에서 마우스 다운 시 리사이징 시작
  const handleMouseDown = () => {
    isResizing.current = true
    document.body.style.cursor = 'col-resize' // 전체 화면에 리사이징 커서 표시
    document.body.style.userSelect = 'none' // 드래그 중 텍스트 선택 방지
  }

  // RightMenu 허용 최대 너비 (실제 컨테이너 너비 기준, ChatSection 최소 확보)
  const getRightMenuMaxWidth = useCallback(() => {
    const containerWidth = contentBoxRef.current?.clientWidth ?? window.innerWidth
    return containerWidth - LEFTMENU_WIDTH - LEFTMENU_GAP - CHATSECTION_MIN_WIDTH - RESIZER_WIDTH
  }, [])

  // rightMenuWidth를 현재 허용 범위로 클램프 (뷰포트/컨테이너 초과 방지)
  const clampRightMenuWidth = useCallback(() => {
    const maxW = getRightMenuMaxWidth()
    setRightMenuWidth(prev => Math.min(maxW, Math.max(RIGHTMENU_MIN_WIDTH, prev)))
  }, [getRightMenuMaxWidth])

  // 마운트 시 + 창/컨테이너 크기 변경 시 클램프
  useEffect(() => {
    clampRightMenuWidth()
  }, [clampRightMenuWidth])

  useEffect(() => {
    const el = contentBoxRef.current
    if (!el) return
    const ro = new ResizeObserver(() => clampRightMenuWidth())
    ro.observe(el)
    return () => ro.disconnect()
  }, [clampRightMenuWidth])

  useEffect(() => {
    window.addEventListener('resize', clampRightMenuWidth)
    return () => window.removeEventListener('resize', clampRightMenuWidth)
  }, [clampRightMenuWidth])

  // Resizer에서 마우스 이동 시 RightMenu의 너비 조정
  const handleMouseMove = e => {
    if (!isResizing.current) return // 리사이징 중이 아니면 무시

    // 마우스 위치에서 화면 오른쪽 끝까지의 거리 = RightMenu의 새로운 너비
    const newWidth = window.innerWidth - e.clientX
    const maxWidth = getRightMenuMaxWidth()

    // 최소·최대 범위로 클램프하여 설정 (뷰포트 초과 방지)
    setRightMenuWidth(Math.min(maxWidth, Math.max(RIGHTMENU_MIN_WIDTH, newWidth)))
  }

  // Resizer에서 마우스 업 시 리사이징 종료
  const handleMouseUp = () => {
    isResizing.current = false
    document.body.style.cursor = '' // 커서를 기본값으로 복구
    document.body.style.userSelect = '' // 텍스트 선택 가능하도록 복구
  }

  return (
    <RightMenuControllerProvider
      chatRoomId={selectedChatRoomId}
      roomDetail={roomDetail}
      selectedFromTabValue={selectedFromTabValue}
    >
      <Box
        ref={contentBoxRef}
        className={commonLayoutClasses.contentHeightFixed}
        data-fit-viewport
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          overflow: 'visible'
        }}
      >
        <Grid
          container
          flexDirection='column'
          sx={{ gap: '24px', flex: 1, minHeight: 0, minWidth: 0, overflow: 'visible' }}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <Grid size={12} sx={{ flexShrink: 0, minWidth: 0 }}>
            <Navbar waitingChats={waitingChats} onChatStart={handleWaitingChatSelect} />
          </Grid>

          <Grid
            container
            flexDirection='row'
            size={12}
            sx={{ flex: 1, minHeight: 0, minWidth: 0, flexWrap: 'nowrap', gap: '15px', overflow: 'visible' }}
          >
            <Grid sx={{ flexShrink: 0 }}>
              <LeftMenu
                selectedChatRoomId={selectedChatRoomId}
                optimisticChatStartRoomId={optimisticChatStartRoomId}
                onOptimisticChatStartApplied={handleOptimisticChatStartApplied}
                onSelectChatRoom={handleSelectChatRoom}
                closedChatRoomId={closedChatRoomId}
                onClosedChatRoomHandled={() => setClosedChatRoomId(null)}
                onChatRoomClosedFromCard={id => setClosedChatRoomId(id)}
                onChatRoomHoldToggledFromCard={handleHoldToggled}
                onOpenTransferDialog={payload => {
                  setTransferDialogPayload(payload ?? null)
                  setTransferDialogOpen(true)
                }}
                holdToggleEvent={holdToggleEvent}
                onHoldToggleHandled={handleHoldToggleHandled}
                takeOverPayload={takeOverPayload}
                onTakeOverHandled={() => setTakeOverPayload(null)}
                leftMenuApplyDeltaRef={leftMenuApplyDeltaRef}
                allTabRefreshTrigger={allTabRefreshTrigger}
                waitingChats={waitingChats}
              />
            </Grid>

            <Grid
              container
              flexDirection='row'
              sx={{
                flexGrow: 1,
                flexWrap: 'nowrap',
                gap: 0,
                minWidth: 0,
                overflow: 'visible'
              }}
            >
              <Grid sx={{ flexGrow: 1, minWidth: `${CHATSECTION_MIN_WIDTH}px`, width: `${CHATSECTION_MIN_WIDTH}px` }}>
                <ChatSectionWithRightMenuController
                  chatRoomId={selectedChatRoomId}
                  onRoomDetailChange={setRoomDetail}
                  optimisticChatStartRoomId={optimisticChatStartRoomId}
                  onOptimisticChatStartApplied={handleOptimisticChatStartApplied}
                  onChatRoomClosedFromParent={() => setClosedChatRoomId(selectedChatRoomId)}
                  onChatRoomHoldToggledFromParent={handleHoldToggled}
                  holdToggleEvent={holdToggleEvent}
                  agentId={agentId}
                  onTransferSuccess={(chatRoomId, afterAgent, takeOverMemo) => {
                    setTakeOverPayload({
                      chatRoomId,
                      afterAgent: afterAgent ?? null,
                      takeOverMemo: takeOverMemo ?? null
                    })
                    // 이관 후 상세 재조회 (ChatNavbar 상태 업데이트용)
                    if (String(chatRoomId) === String(selectedChatRoomId)) {
                      setRoomDetailRefreshTrigger(t => t + 1)
                    }
                  }}
                  isWaitingRoom={waitingChats.some(
                    c => c.chatRoomId != null && String(c.chatRoomId) === String(selectedChatRoomId)
                  )}
                  selectedFromTabValue={selectedFromTabValue}
                  onStartConsult={handleConfirmStartConsult}
                  roomDetailRefreshTrigger={roomDetailRefreshTrigger}
                  onAssignAgentSuccess={() => setRoomDetailRefreshTrigger(t => t + 1)}
                  onOpenTransferDialog={() => {
                    setTransferDialogPayload(null)
                    setTransferDialogOpen(true)
                  }}
                />
              </Grid>

              <Box
                onMouseDown={handleMouseDown}
                sx={{
                  width: `${RESIZER_WIDTH}px`,
                  flexShrink: 0,
                  cursor: 'col-resize',
                  backgroundColor: 'transparent'
                }}
              />

              <Grid sx={{ flexShrink: 0, width: `${rightMenuWidth}px`, minWidth: `${RIGHTMENU_MIN_WIDTH}px` }}>
                <RightMenu />
              </Grid>
            </Grid>
          </Grid>
        </Grid>
        <AlertTwc message={alertMessage.message} isOpen={alertOpen} callbackAlertEvent={closeAlert} />
      </Box>
      <TransferCounselDialog
        isOpen={transferDialogOpen}
        onClose={() => {
          setTransferDialogOpen(false)
          setTransferDialogPayload(null)
        }}
        chatRoomId={transferDialogPayload?.chatRoomId ?? selectedChatRoomId}
        brandId={transferDialogPayload?.brandId ?? roomDetail?.brand?.id}
        agentId={transferDialogPayload?.agentId ?? agentId}
        onTransferSuccess={(chatRoomId, afterAgent, takeOverMemo) => {
          setTakeOverPayload({
            chatRoomId,
            afterAgent: afterAgent ?? null,
            takeOverMemo: takeOverMemo ?? null
          })
          if (String(chatRoomId) === String(selectedChatRoomId)) {
            setRoomDetailRefreshTrigger(t => t + 1)
          }
          setTransferDialogOpen(false)
          setTransferDialogPayload(null)
        }}
      />
    </RightMenuControllerProvider>
  )
}
