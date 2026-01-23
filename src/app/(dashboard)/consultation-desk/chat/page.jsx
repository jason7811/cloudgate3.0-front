'use client'

import { useState, useRef } from 'react'
import { Box } from '@mui/material'
import Grid from '@mui/material/Grid2'
import LeftMenu from './_components/left-menu/LeftMenu'
import ChatSection from './_components/chat-section/ChatSection'
import Navbar from './_components/navbar/Navbar'
import RightMenu from './_components/right-menu/RightMenu'

export default function ChatConsultationDeskPage() {
  const [rightMenuWidth, setRightMenuWidth] = useState(425)
  const isResizing = useRef(false)

  const LEFTMENU_WIDTH = 360 // LeftMenu 너비
  const LEFTMENU_GAP = 15 // LeftMenu와 ChatSection 사이 gap
  const RESIZER_WIDTH = 15 // Resizer 너비
  const CHATSECTION_MIN_WIDTH = 200 // ChatSection 최소 너비
  const RIGHTMENU_MIN_WIDTH = 200 // RightMenu 최소 너비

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
    <Grid
      container
      flexDirection='column'
      sx={{ gap: '24px' }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <Grid size={12}>
        <Navbar />
      </Grid>

      <Grid container flexDirection='row' size={12} sx={{ flexWrap: 'nowrap', gap: '15px' }}>
        <Grid sx={{ flexShrink: 0 }}>
          <LeftMenu />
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
  )
}
