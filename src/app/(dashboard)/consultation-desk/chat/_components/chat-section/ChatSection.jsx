import React, { useRef, useEffect, useState } from 'react'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ChatNavbar from './_components/ChatNavbar'
import ChatInputField from './_components/ChatInputField'
import ChatMessageList from './_components/ChatMessageList'
import api from '@/api/deskApi'

const MESSAGE_LIST_PARAMS = { page: 1, size: 100, ascending: false }

function ChatSection({ chatRoomId, optimisticChatStartRoomId, onOptimisticChatStartApplied }) {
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
        setRoomDetail(data ?? null)
        if (optimisticChatStartRoomId != null && String(chatRoomId) === String(optimisticChatStartRoomId)) {
          onOptimisticChatStartApplied?.()
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setRoomDetail(null)
      })
    return () => controller.abort()
  }, [chatRoomId, optimisticChatStartRoomId, onOptimisticChatStartApplied])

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
          <ChatInputField />
        </Box>
      )}
    </Card>
  )
}

export default ChatSection
