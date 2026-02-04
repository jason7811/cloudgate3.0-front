import React, { useRef, useEffect, useState } from 'react'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ChatNavbar from './ui/ChatNavbar'
import ChatInputField from './ui/ChatInputField'
import ChatMessageList from './ui/ChatMessageList'
import api from '@/api/deskApi'

const MESSAGE_LIST_PARAMS = { page: 1, size: 100, ascending: false }

function ChatSection({
  chatRoomId,
  optimisticChatStartRoomId,
  onOptimisticChatStartApplied,
  onChatRoomClosedFromParent
}) {
  const containerRef = useRef(null)
  const [width, setWidth] = useState(0)
  const [messages, setMessages] = useState([])
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [messagesError, setMessagesError] = useState(null)
  const [roomDetail, setRoomDetail] = useState(null)
  const [banWords, setBanWords] = useState([])

  useEffect(() => {
    if (!chatRoomId) {
      setMessages([])
      setMessagesError(null)
      setRoomDetail(null)
      setBanWords([])
      return
    }
    const controller = new AbortController()
    setMessagesLoading(true)
    setMessagesError(null)
    api
      .chatRoomTab()
      .getMessageList({
        chatRoomId,
        sendData: MESSAGE_LIST_PARAMS
      })
      .then(res => {
        if (controller.signal.aborted) return
        const list = res.data?.data ?? res.data?.content ?? res.data ?? []
        setMessages(Array.isArray(list) ? list : [])
      })
      .catch(err => {
        if (controller.signal.aborted) return
        setMessagesError(err)
        setMessages([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setMessagesLoading(false)
      })
    return () => controller.abort()
  }, [chatRoomId])

  useEffect(() => {
    if (!chatRoomId) return
    const controller = new AbortController()
    api
      .chatRoomTab()
      .getBanWords({ chatRoomId, sendData: {} })
      .then(res => {
        if (controller.signal.aborted) return
        const raw = res?.data
        const list = raw?.data ?? raw?.banWords ?? raw?.content ?? (Array.isArray(raw) ? raw : [])
        const arr = Array.isArray(list)
          ? list.map(w => (typeof w === 'string' ? w : (w?.word ?? w?.name ?? String(w))))
          : []
        setBanWords(arr)
      })
      .catch(() => {
        if (!controller.signal.aborted) setBanWords([])
      })
    return () => controller.abort()
  }, [chatRoomId])

  useEffect(() => {
    if (!chatRoomId) return
    const controller = new AbortController()
    api
      .chatRoomTab()
      .getChatRoomDetail({ chatRoomId, sendData: {} })
      .then(res => {
        if (controller.signal.aborted) return
        const data = res.data?.data ?? res.data
        const detail = data ?? null
        const isOptimisticRoom =
          optimisticChatStartRoomId != null && String(chatRoomId) === String(optimisticChatStartRoomId)
        // 대기큐에서 상담 시작 직후: 서버가 아직 WAITING을 줄 수 있으므로 roomDetail에 ACTIVE 반영 후 플래그 해제
        if (isOptimisticRoom) {
          setRoomDetail(detail ? { ...detail, status: 'ACTIVE' } : null)
          onOptimisticChatStartApplied?.()
        } else {
          setRoomDetail(detail)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setRoomDetail(null)
      })
    return () => controller.abort()
    // optimisticChatStartRoomId/onOptimisticChatStartApplied 제외: 플래그 해제 시 effect 재실행되면 서버 WAITING으로 roomDetail이 다시 덮어씌워짐
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatRoomId])

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setWidth(containerRef.current.offsetWidth)
      }
    }

    updateWidth()
    const resizeObserver = new ResizeObserver(updateWidth)
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    return () => {
      resizeObserver.disconnect()
    }
  }, [])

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
          containerWidth={width}
          roomDetail={
            chatRoomId && String(chatRoomId) === String(optimisticChatStartRoomId)
              ? { ...(roomDetail || {}), status: 'ACTIVE' }
              : roomDetail
          }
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
      {chatRoomId && (
        <Box sx={{ flexShrink: 0, p: 4, pt: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <ChatInputField
            channelName={roomDetail?.moduleChannel?.channelName?.code ?? roomDetail?.moduleChannel?.channelName ?? ''}
          />
        </Box>
      )}
    </Card>
  )
}

export default ChatSection
