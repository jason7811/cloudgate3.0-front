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
import { useChatEvents } from '@/app/(dashboard)/consultation-desk/chat/_components/shared'
import { useBrandSocketHandler } from '@/app/(dashboard)/consultation-desk/chat/_components/shared/hooks/useBrandSocketHandler'
import { AlertTwc, useAlert } from '@/components/dialog/AlertTwc'
import { setDisplayingChatRoomId, setCurrentChatRoomId, setAgentId, setWorkPlaceId } from '@/store/chatSlice'
import { subscribe, unsubscribe } from '@/socket'

export default function ChatConsultationDeskPage() {
  const dispatch = useDispatch()
  const agentId = useSelector(state => state.userInfo?.info?.agentId)
  const workPlaceId = useSelector(state => state.workplaceSlice?.userDetails?.workPlaceId)

  // UI 상태
  const [rightMenuWidth, setRightMenuWidth] = useState(425)
  const isResizing = useRef(false)

  // 채팅 관련 상태
  const [waitingChats, setWaitingChats] = useState([])
  const [allTabRefreshTrigger, setAllTabRefreshTrigger] = useState(0)
  const allTabRefreshTimeoutRef = useRef(null)
  const [roomDetailRefreshTrigger, setRoomDetailRefreshTrigger] = useState(0)
  const [selectedFromTabValue, setSelectedFromTabValue] = useState(null)
  const [takeOverPayload, setTakeOverPayload] = useState(null)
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

  // 브랜드 구독 소켓 핸들러
  const handleBrandMessage = useBrandSocketHandler({
    leftMenuDelta: leftMenuApplyDeltaRef.current,
    waitingChats,
    setWaitingChats,
    setAllTabRefreshTrigger,
    allTabRefreshTimeoutRef,
    selectedChatRoomId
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
          })
          .catch(() => {})
      } else {
        selectRoom()
      }
    },
    [agentId, showAlert]
  )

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

  // Resizer에서 마우스 이동 시 RightMenu의 너비 조정
  const handleMouseMove = e => {
    if (!isResizing.current) return // 리사이징 중이 아니면 무시

    // 마우스 위치에서 화면 오른쪽 끝까지의 거리 = RightMenu의 새로운 너비
    const newWidth = window.innerWidth - e.clientX

    // RightMenu 최대 너비 = 전체 너비 - LeftMenu - Gap - ChatSection 최소 - Resizer
    const maxWidth = window.innerWidth - LEFTMENU_WIDTH - LEFTMENU_GAP - CHATSECTION_MIN_WIDTH - RESIZER_WIDTH

    // RightMenu의 최소값과 최대값 사이에서만 너비 변경 허용
    if (newWidth >= RIGHTMENU_MIN_WIDTH && newWidth <= maxWidth) {
      setRightMenuWidth(newWidth)
    }
  }

  // Resizer에서 마우스 업 시 리사이징 종료
  const handleMouseUp = () => {
    isResizing.current = false
    document.body.style.cursor = '' // 커서를 기본값으로 복구
    document.body.style.userSelect = '' // 텍스트 선택 가능하도록 복구
  }

  return (
    <Box
      className={commonLayoutClasses.contentHeightFixed}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0
      }}
    >
      <Grid
        container
        flexDirection='column'
        sx={{ gap: '24px', flex: 1, minHeight: 0 }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <Grid size={12} sx={{ flexShrink: 0 }}>
          <Navbar waitingChats={waitingChats} onChatStart={handleWaitingChatSelect} />
        </Grid>

        <Grid container flexDirection='row' size={12} sx={{ flex: 1, minHeight: 0, flexWrap: 'nowrap', gap: '15px' }}>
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
              holdToggleEvent={holdToggleEvent}
              onHoldToggleHandled={handleHoldToggleHandled}
              takeOverPayload={takeOverPayload}
              onTakeOverHandled={() => setTakeOverPayload(null)}
              leftMenuApplyDeltaRef={leftMenuApplyDeltaRef}
              allTabRefreshTrigger={allTabRefreshTrigger}
              waitingChats={waitingChats}
            />
          </Grid>

          <Grid container flexDirection='row' sx={{ flexGrow: 1, flexWrap: 'nowrap', gap: 0 }}>
            <Grid sx={{ flexGrow: 1, minWidth: `${CHATSECTION_MIN_WIDTH}px` }}>
              <ChatSection
                chatRoomId={selectedChatRoomId}
                optimisticChatStartRoomId={optimisticChatStartRoomId}
                onOptimisticChatStartApplied={handleOptimisticChatStartApplied}
                onChatRoomClosedFromParent={() => setClosedChatRoomId(selectedChatRoomId)}
                onChatRoomHoldToggledFromParent={handleHoldToggled}
                holdToggleEvent={holdToggleEvent}
                agentId={agentId}
                onTransferSuccess={(chatRoomId, afterAgent, takeOverMemo) => {
                  setTakeOverPayload({ chatRoomId, afterAgent: afterAgent ?? null, takeOverMemo: takeOverMemo ?? null })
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
  )
}
