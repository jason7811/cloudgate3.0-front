import React, { useRef, useEffect, useState } from 'react'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid2'
import InputChatCard from './ui/InputChatCard'
import RightMenu from './ui/RightMenu'

function Navbar({ waitingChats = [], onChatStart }) {
  const scrollContainerRef = useRef(null)
  const [needsScroll, setNeedsScroll] = useState(false)

  useEffect(() => {
    const checkScroll = () => {
      if (scrollContainerRef.current) {
        const hasScroll = scrollContainerRef.current.scrollWidth > scrollContainerRef.current.clientWidth
        setNeedsScroll(hasScroll)
      }
    }

    checkScroll()
    window.addEventListener('resize', checkScroll)
    return () => window.removeEventListener('resize', checkScroll)
  }, [waitingChats])

  return (
    <Card
      sx={{
        width: '100%',
        height: '62px',
        borderRadius: '6px',
        gap: '12px',
        pl: '4px',
        pr: '18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}
    >
      <Grid
        ref={scrollContainerRef}
        container
        gap={1}
        flexWrap='nowrap'
        pt={1}
        sx={{
          flex: 1,
          minWidth: 0,
          overflowX: 'auto',
          overflowY: 'hidden',
          pb: needsScroll ? 0 : '4px',
          '&::-webkit-scrollbar': {
            height: '4px'
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: 'transparent'
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: 'transparent',
            borderRadius: '2px',
            transition: 'background-color 0.2s'
          },
          '&:hover::-webkit-scrollbar-thumb': {
            backgroundColor: 'transparent'
          },
          '&:active::-webkit-scrollbar-thumb': {
            backgroundColor: 'transparent'
          }
        }}
      >
        {waitingChats.map((chat, index) => (
          <Grid key={`waiting-${chat.chatRoomId ?? index}`} size='auto' sx={{ flexShrink: 0 }}>
            <InputChatCard chatData={chat} onClick={() => onChatStart?.(chat.chatRoomId)} />
          </Grid>
        ))}
      </Grid>
      <Box sx={{ flexShrink: 0 }}>
        <RightMenu waitingChats={waitingChats} />
      </Box>
    </Card>
  )
}

export default Navbar
