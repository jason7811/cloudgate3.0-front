'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import BreakpointDebug from './BreakpointDebug'

/**
 * 우측 하단 아이콘 버튼. 클릭 시 창 크기·breakpoint 패널 켜기/끄기.
 * 흰 배경에서 호버 시 어두워져 잘 보이도록 함.
 */
const BreakpointDebugTrigger = () => {
  const searchParams = useSearchParams()
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (searchParams.get('debug') === 'breakpoint') setShow(true)
  }, [searchParams])

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 16,
        right: 16,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 1
      }}
    >
      {show && (
        <Box sx={{ mb: 0.5 }}>
          <BreakpointDebug embedded />
        </Box>
      )}
      <IconButton
        onClick={() => setShow(prev => !prev)}
        size='small'
        disableRipple
        sx={theme => ({
          bgcolor: show ? 'primary.main' : 'grey.800',
          color: show ? 'primary.contrastText' : 'grey.200',
          '&:hover': {
            backgroundColor: `${show ? theme.palette.primary.dark : theme.palette.grey[900]} !important`,
            color: show ? theme.palette.primary.contrastText : theme.palette.grey[100]
          }
        })}
        aria-label={show ? '뷰 닫기' : '뷰 열기'}
      >
        <i className='tabler-device-desktop-analytics' style={{ fontSize: 20 }} />
      </IconButton>
    </Box>
  )
}

export default BreakpointDebugTrigger
