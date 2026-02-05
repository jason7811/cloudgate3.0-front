import React from 'react'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ChatNavbar from './ui/ChatNavbar'
import ChatInputField from './ui/ChatInputField'
import ChatMessageList from './ui/ChatMessageList'
import { useChatSectionController } from '../shared'
import Button from '@mui/material/Button'

function ChatSection({
  chatRoomId,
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
  roomDetailRefreshTrigger
}) {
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
    onOptimisticChatStartApplied,
    roomDetailRefreshTrigger
  })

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
          onChatRoomClosed={() => {
            setRoomDetail(prev => (prev ? { ...prev, status: 'SUMMARY_WAITING' } : null))
            onChatRoomClosedFromParent?.()
          }}
        />
      </Box>
      <Box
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
          <ChatMessageList messages={messages} banWords={banWords} />
        )}
      </Box>
      {chatRoomId && (() => {
        // 완료 탭: 하단 미노출
        if (selectedFromTabValue === 'COMPLETED') return null
        // 전체 탭: 할당·대기중만 상담 시작하기, 그 외 미노출
        if (selectedFromTabValue === 'all') {
          if (effectiveStatus === 'WAITING' || effectiveStatus === 'ASSIGN') {
            return (
              <Box sx={{ flexShrink: 0, p: 4, pt: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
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
        // 나머지 탭: 기존 로직
        return (
          <Box sx={{ flexShrink: 0, p: 4, pt: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {isWaitingRoom ? (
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
            ) : effectiveStatus === 'SUMMARY_WAITING' ? (
              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <Button variant='contained' color='primary' onClick={() => {}} sx={{ width: '100%' }}>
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
                onTransferSuccess={onTransferSuccess}
                onHoldSuccess={() => {
                  handleHoldSuccess()
                  onChatRoomHoldToggledFromParent?.(chatRoomId)
                }}
              />
            )}
          </Box>
        )
      })()}
    </Card>
  )
}

export default ChatSection
