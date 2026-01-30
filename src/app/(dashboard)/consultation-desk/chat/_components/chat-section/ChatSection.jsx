import React, { useRef, useEffect, useState } from 'react'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import ChatNavbar from './_components/ChatNavbar'
import ChatInputField from './_components/ChatInputField'
import ChatMessageList from './_components/ChatMessageList'
import BanWordNotice from './_components/BanWordNotice'
import { ChatMockData, ChatCustomerMockData } from '../shared/chatMockData'
import { banMockData } from '../shared/banMockData'

function ChatSection() {
  const containerRef = useRef(null)
  const [width, setWidth] = useState(0)
  const [banNoticeOpen, setBanNoticeOpen] = useState(true)

  const banConfig = banMockData?.data?.[0]
  const useBanWord = banConfig?.useBanWord ?? false
  const banWords = banConfig?.banWords ?? []
  const customer = ChatCustomerMockData?.data ?? {}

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
        <ChatNavbar containerWidth={width} customer={customer} />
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
        <ChatMessageList messages={ChatMockData.data || []} banWords={banWords} />
      </Box>
      <Box sx={{ flexShrink: 0, p: 4, pt: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <ChatInputField />
      </Box>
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
          <Box sx={{ pointerEvents: 'auto' }}>
            <BanWordNotice open={banNoticeOpen} onClose={() => setBanNoticeOpen(false)} />
          </Box>
        </Box>
      )}
    </Card>
  )
}

export default ChatSection
