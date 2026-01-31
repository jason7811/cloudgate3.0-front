'use client'

import { useState, useRef, useMemo } from 'react'
import { Box } from '@mui/material'
import Grid from '@mui/material/Grid2'
import LeftMenu from './_components/left-menu/LeftMenu'
import ChatSection from './_components/chat-section/ChatSection'
import Navbar from './_components/navbar/Navbar'
import RightMenu from './_components/right-menu/RightMenu'
import { mockChatData, mockWaitData } from './_components/shared'
import { commonLayoutClasses } from '@layouts/utils/layoutClasses'

export default function ChatConsultationDeskPage() {
  const [rightMenuWidth, setRightMenuWidth] = useState(425)
  const isResizing = useRef(false)

  // 대기중/상담중 데이터 상태 관리
  const [waitingChats, setWaitingChats] = useState(() => [...mockWaitData.data])
  const [activeChats, setActiveChats] = useState(() => [...mockChatData.data])

  // 대기중 → 상담중으로 변경하는 핸들러
  const handleChatStart = chatRoomId => {
    setWaitingChats(prev => {
      const chatToMove = prev.find(chat => chat.chatRoomId === chatRoomId)
      if (!chatToMove) return prev

      // 상태를 ACTIVE로 변경하고 agent 정보 추가 (임시로 기본값 설정)
      const updatedChat = {
        ...chatToMove,
        status: 'ACTIVE',
        agent: {
          callWorkingStatus: 'WORKING',
          createBy: 'user1',
          createDate: Date.now(),
          email: 'agent@thewc.co.kr',
          id: 1,
          loginId: 'agent123',
          modifyBy: 'user1',
          modifyDate: Date.now(),
          name: '상담사',
          ticketAgentId: 1000,
          workingStatus: 'WORKING'
        },
        startTime: new Date().toISOString()
      }

      // activeChats에 추가
      setActiveChats(prev => [...prev, updatedChat])

      // waitingChats에서 제거
      return prev.filter(chat => chat.chatRoomId !== chatRoomId)
    })
  }

  // LeftMenu에서 사용할 통합 데이터
  const allChatData = useMemo(() => {
    return [...activeChats, ...waitingChats]
  }, [activeChats, waitingChats])

  // 새 메시지 상태도 함께 전달 (필요시)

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
          <Navbar waitingChats={waitingChats} onChatStart={handleChatStart} />
        </Grid>

        <Grid
          container
          flexDirection='row'
          size={12}
          sx={{ flex: 1, minHeight: 0, flexWrap: 'nowrap', gap: '15px' }}
        >
        <Grid sx={{ flexShrink: 0 }}>
          <LeftMenu allChatData={allChatData} />
        </Grid>

        <Grid container flexDirection='row' sx={{ flexGrow: 1, flexWrap: 'nowrap', gap: 0 }}>
          <Grid sx={{ flexGrow: 1, minWidth: `${CHATSECTION_MIN_WIDTH}px` }}>
            <ChatSection />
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
    </Box>
  )
}
