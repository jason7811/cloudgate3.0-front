import React, { useRef, useEffect, useCallback, useMemo } from 'react'
import { useDispatch } from 'react-redux'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ChatNavbar from './ui/ChatNavbar'
import ChatInputField from './ui/ChatInputField'
import ChatMessageList from './ui/ChatMessageList'
import { useChatSectionController, getChannelIcon, useRightMenuController, RIGHT_MENU_VIEW } from '../shared'
import Button from '@mui/material/Button'
import api from '@/api/deskApi'
import { addLocalMessage, removeMessage } from '@/store/chatSlice'
import ChatSummaryBox from './ui/ChatSummaryBox'

function ChatSection({
  chatRoomId,
  onRoomDetailChange,
  optimisticChatStartRoomId,
  onOptimisticChatStartApplied,
  onChatRoomClosedFromParent,
  onChatRoomHoldToggledFromParent,
  holdToggleEvent,
  agentId,
  onTransferSuccess,
  isWaitingRoom,
  selectedFromTabValue,
  onStartConsult,
  onAssignAgentSuccess,
  onOpenTransferDialog
}) {
  const dispatch = useDispatch()
  const { templateMessage, clearTemplateMessage, faqSearchMode, toggleFaqSearchMode, openView, selectedView } =
    useRightMenuController()

  /** 오른쪽 메뉴 클릭: Context openView 호출 (Navbar와 RightMenu 패널 동기화) */
  const handleRightMenuItemClick = useCallback(
    (view, payload) => {
      if (!view) return
      openView?.(view, payload ?? { chatRoomId })
    },
    [openView, chatRoomId]
  )
  const {
    containerRef,
    containerWidth,
    messages,
    messagesLoading,
    messagesError,
    roomDetail,
    setRoomDetail,
    banWords,
    effectiveChannelName,
    effectiveStatus,
    handleHoldSuccess
  } = useChatSectionController({
    chatRoomId,
    optimisticChatStartRoomId,
    holdToggleEvent,
    onOptimisticChatStartApplied
  })

  // roomDetail 변경 시 상위로 전달 (RightMenu에서 operation/ticket 새 창 등에 사용)
  useEffect(() => {
    onRoomDetailChange?.(roomDetail)
  }, [roomDetail, onRoomDetailChange])

  /** 이관 성공: 들고 있는 room(roomDetail)을 부모에 넘겨 후처리 목록에 넣고 호출 */
  const handleTransferSuccess = useCallback(
    (id, afterAgent, takeOverMemo) => {
      onTransferSuccess?.(id, afterAgent, takeOverMemo, roomDetail)
    },
    [onTransferSuccess, roomDetail]
  )

  /** 전송 실패 메시지를 리스트에 추가 (failed 상태로 표시) */
  const handleSendFailed = useCallback(
    text => {
      if (!chatRoomId || !text?.trim()) return
      const message = {
        id: `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        sendStatus: 'failed',
        content: JSON.stringify({ text: text.trim() }),
        messageType: 'TEXT',
        senderType: 'AGENT',
        senderName: '상담사',
        createDate: new Date().toISOString()
      }
      dispatch(addLocalMessage({ chatRoomId, message }))
    },
    [chatRoomId, dispatch]
  )

  /** failed 메시지 재전송 */
  const handleRetryMessage = useCallback(
    async message => {
      if (!chatRoomId || !agentId || message?.sendStatus !== 'failed') return
      let text = ''
      try {
        const content = typeof message.content === 'string' ? JSON.parse(message.content) : message.content
        text = content?.text ?? ''
      } catch {
        text = String(message.content ?? '')
      }
      if (!text.trim()) return
      try {
        await api.chatRoomTab().postSendTextChatMessage({
          sendData: {
            chatRoomId: Number(chatRoomId),
            assistanceFaqId: null,
            agentId: Number(agentId),
            message: text.trim(),
            url: null
          }
        })
        dispatch(removeMessage({ chatRoomId, messageId: message.id }))
      } catch (err) {
        console.error('재전송 실패:', err)
      }
    },
    [chatRoomId, agentId, dispatch]
  )

  /** failed 메시지 삭제 */
  const handleDeleteMessage = useCallback(
    message => {
      if (!chatRoomId || !message?.id) return
      dispatch(removeMessage({ chatRoomId, messageId: message.id }))
    },
    [chatRoomId, dispatch]
  )

  // 브랜드 정보를 고정된 객체로 메모이제이션 (참조 안정화)
  const brandInfo = useMemo(() => {
    return {
      id: roomDetail?.brand?.id || null,
      name: roomDetail?.brand?.name || null,
      brandIcon: roomDetail?.brand?.brandIcon || null
    }
  }, [roomDetail?.brand?.id, roomDetail?.brand?.name, roomDetail?.brand?.brandIcon])

  // 브랜드 아이콘 및 채널 아이콘 프리로드 (link preload로 강제 캐싱)
  useEffect(() => {
    const preloadLinks = []

    // 브랜드 아이콘
    if (brandInfo.brandIcon) {
      const link = document.createElement('link')
      link.rel = 'preload'
      link.as = 'image'
      link.href = brandInfo.brandIcon
      document.head.appendChild(link)
      preloadLinks.push(link)
    }

    // 채널 아이콘
    if (effectiveChannelName) {
      const channelIcon = getChannelIcon(effectiveChannelName)
      if (channelIcon) {
        const link = document.createElement('link')
        link.rel = 'preload'
        link.as = 'image'
        link.href = channelIcon
        document.head.appendChild(link)
        preloadLinks.push(link)
      }
    }

    // 시스템 아이콘
    const systemLink = document.createElement('link')
    systemLink.rel = 'preload'
    systemLink.as = 'image'
    systemLink.href = '/images/icon/himart_icon.svg'
    document.head.appendChild(systemLink)
    preloadLinks.push(systemLink)

    // cleanup: 컴포넌트 언마운트 시 preload link 제거
    return () => {
      preloadLinks.forEach(link => {
        if (link.parentNode) {
          link.parentNode.removeChild(link)
        }
      })
    }
  }, [brandInfo.brandIcon, effectiveChannelName])

  // 새 메시지 발생 시 최하단으로 자동 스크롤 기능
  const messageListScrollRef = useRef(null)
  useEffect(() => {
    if (!messages?.length) return
    const el = messageListScrollRef.current
    if (!el) return
    const scrollToBottom = () => {
      el.scrollTop = el.scrollHeight
    }
    requestAnimationFrame(scrollToBottom)
  }, [messages?.length])

  return (
    <Card
      ref={containerRef}
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: 'customColors.chatBg',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      <Box sx={{ flexShrink: 0 }}>
        <ChatNavbar
          containerWidth={containerWidth}
          roomDetail={roomDetail}
          hasChatRoom={Boolean(chatRoomId)}
          chatRoomId={chatRoomId}
          selectedFromTabValue={selectedFromTabValue}
          selectedRightMenuView={selectedView}
          onRightMenuItemClick={handleRightMenuItemClick}
          onChatRoomClosed={() => {
            setRoomDetail(prev => (prev ? { ...prev, status: 'SUMMARY_WAITING' } : null))
            onChatRoomClosedFromParent?.()
          }}
          onAssignAgentSuccess={onAssignAgentSuccess}
        />
      </Box>
      <Box
        ref={messageListScrollRef}
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          p: '16px'
        }}
      >
        <Box sx={{ flexShrink: 0, mb: 4 }}>
          <ChatSummaryBox />
        </Box>
        {messagesLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
            <Typography variant='body2' color='text.secondary'>
              로딩 중...
            </Typography>
          </Box>
        ) : messagesError ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
            <Typography variant='body2' color='error'>
              메시지 목록을 불러오지 못했습니다.
            </Typography>
          </Box>
        ) : (
          <ChatMessageList
            messages={messages}
            banWords={banWords}
            onRetryMessage={handleRetryMessage}
            onDeleteMessage={handleDeleteMessage}
            brandInfo={brandInfo}
            fallbackChannelName={effectiveChannelName}
            isFaqSearchMode={faqSearchMode}
            onFaqMessageSelect={msg => openView(RIGHT_MENU_VIEW.AI_FAQ_ASSISTANT, { message: msg })}
          />
        )}
      </Box>
      {chatRoomId &&
        (() => {
          // 완료 탭: 하단 미노출
          if (selectedFromTabValue === 'COMPLETED') return null
          // 전체 탭: 할당·대기중만 상담 시작하기, 그 외 미노출
          if (selectedFromTabValue === 'all') {
            if (effectiveStatus === 'WAITING' || effectiveStatus === 'ASSIGN') {
              return (
                <Box
                  sx={{ flexShrink: 0, p: 4, pt: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                >
                  <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <Button
                      variant='contained'
                      color='success'
                      onClick={() => onStartConsult?.(chatRoomId)}
                      sx={{ width: '100%' }}
                    >
                      상담 시작하기
                    </Button>
                  </Box>
                </Box>
              )
            }
            return null
          }
          // 나머지 탭: 후처리 탭 또는 내가 이관/배정 보낸 경우(TAKE_OVER_ROOM + room.agent !== 나) → 입력창 숨기고 '상담 기록 입력'만 표시
          const roomAgentId = roomDetail?.agent?.id
          const isMyAssignOrTransferAway =
            roomAgentId != null && agentId != null && Number(roomAgentId) !== Number(agentId)
          const isSummaryWaitingView =
            effectiveStatus === 'SUMMARY_WAITING' ||
            (roomDetail?.status === 'TAKE_OVER_ROOM' &&
              (selectedFromTabValue === 'SUMMARY_WAITING' || isMyAssignOrTransferAway))
          return (
            <Box sx={{ flexShrink: 0, p: 4, pt: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {isWaitingRoom || selectedFromTabValue === 'ASSIGN' ? (
                <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <Button
                    variant='contained'
                    color='success'
                    onClick={() => onStartConsult?.(chatRoomId)}
                    sx={{ width: '100%' }}
                  >
                    상담 시작하기
                  </Button>
                </Box>
              ) : isSummaryWaitingView ? (
                <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <Button
                    variant='contained'
                    color='primary'
                    onClick={() => openView?.(RIGHT_MENU_VIEW.COUNSEL_NOTE)}
                    sx={{ width: '100%' }}
                  >
                    상담 기록 입력
                  </Button>
                </Box>
              ) : (
                <ChatInputField
                  chatRoomId={chatRoomId}
                  brandId={roomDetail?.brand?.id}
                  channelName={effectiveChannelName}
                  status={effectiveStatus}
                  agentId={agentId}
                  onTransferSuccess={handleTransferSuccess}
                  onOpenTransferDialog={onOpenTransferDialog}
                  onHoldSuccess={() => {
                    handleHoldSuccess()
                    onChatRoomHoldToggledFromParent?.(chatRoomId)
                  }}
                  onSendFailed={handleSendFailed}
                  templateMessage={templateMessage}
                  onTemplateMessageApplied={clearTemplateMessage}
                  isFaqSearchMode={faqSearchMode}
                  onFaqSearchModeToggle={toggleFaqSearchMode}
                />
              )}
            </Box>
          )
        })()}
    </Card>
  )
}

export default ChatSection
