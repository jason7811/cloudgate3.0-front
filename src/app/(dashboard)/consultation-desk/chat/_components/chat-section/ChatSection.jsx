import React, { useRef, useEffect, useState } from 'react'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import ChatNavbar from './_components/ChatNavbar'
import ChatInputField from './_components/ChatInputField'

function ChatSection() {
  const containerRef = useRef(null)
  const [width, setWidth] = useState(0)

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
    <Card ref={containerRef} sx={{ width: '100%', height: '100%', backgroundColor: 'customColors.chatBg' }}>
      <ChatNavbar containerWidth={width} />
      <ChatInputField />
    </Card>
  )
}

export default ChatSection
