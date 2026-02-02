import React, { useRef, useEffect, useState } from 'react'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ChatNavbar from './_components/ChatNavbar'
import ChatInputField from './_components/ChatInputField'
import ChatMessageList from './_components/ChatMessageList'
// import BanWordNotice from './_components/BanWordNotice'
import { ChatCustomerMockData } from '../shared/chatMockData'
import { banMockData } from '../shared/banMockData'
import api from '@/api/deskApi'

const MESSAGE_LIST_PARAMS = { page: 1, size: 100, ascending: false }

function ChatSection({ chatRoomId }) {
  const containerRef = useRef(null)
  const [width, setWidth] = useState(0)
  // const [banNoticeOpen, setBanNoticeOpen] = useState(true)
  const [messages, setMessages] = useState([])
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [messagesError, setMessagesError] = useState(null)

  const banConfig = banMockData?.data?.[0]
  const useBanWord = banConfig?.useBanWord ?? false
  const banWords = banConfig?.banWords ?? []
  const customer = ChatCustomerMockData?.data ?? {}

  useEffect(() => {
    if (!chatRoomId) {
      setMessages([])
      setMessagesError(null)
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
        <ChatNavbar containerWidth={width} customer={customer} hasChatRoom={Boolean(chatRoomId)} />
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
      {/* 금칙어 노티 */}
      {useBanWord && (
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: '80px',
            transform: 'translateY(-100%)',
            zIndex: 10,
            display: 'flex',
            justifyContent: 'center',
            px: 2,
            pointerEvents: 'none'
          }}
        >
          {/* <Box sx={{ pointerEvents: 'auto' }}>
            <BanWordNotice open={banNoticeOpen} onClose={() => setBanNoticeOpen(false)} />
          </Box> */}
        </Box>
      )}
    </Card>
  )
}

export default ChatSection
