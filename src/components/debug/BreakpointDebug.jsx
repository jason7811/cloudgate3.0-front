'use client'

import { useState, useEffect } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

// MUI 기본 breakpoints (px)
const BREAKPOINTS = { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 }
const getCurrentBreakpoint = width => {
  if (width >= BREAKPOINTS.xl) return 'xl'
  if (width >= BREAKPOINTS.lg) return 'lg'
  if (width >= BREAKPOINTS.md) return 'md'
  if (width >= BREAKPOINTS.sm) return 'sm'
  return 'xs'
}

/**
 * 창 크기 + MUI breakpoint 임시 표시 (개발용)
 * @param {boolean} [embedded] - true면 fixed 없이 부모 기준 배치 (Trigger 안에서 사용 시)
 */
const BreakpointDebug = ({ embedded = false }) => {
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const update = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight })
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const currentBreakpoint = getCurrentBreakpoint(windowSize.width)

  return (
    <Box
      sx={{
        ...(embedded ? {} : { position: 'fixed', bottom: 16, right: 16, zIndex: 9999 }),
        px: 1.5,
        py: 1,
        borderRadius: 1,
        bgcolor: 'grey.900',
        color: 'grey.100',
        boxShadow: 2,
        fontFamily: 'monospace',
        fontSize: '0.75rem'
      }}
    >
      <Typography component="div" variant="caption" sx={{ fontFamily: 'inherit', fontSize: 'inherit' }}>
        {windowSize.width} × {windowSize.height} px
      </Typography>
      <Typography component="div" variant="caption" sx={{ fontFamily: 'inherit', fontSize: 'inherit', fontWeight: 700 }}>
        breakpoint: {currentBreakpoint}
      </Typography>
      <Typography component="div" variant="caption" sx={{ fontFamily: 'inherit', fontSize: '0.65rem', color: 'grey.400' }}>
        xs:0 sm:600 md:900 lg:1200 xl:1536
      </Typography>
    </Box>
  )
}

export default BreakpointDebug
