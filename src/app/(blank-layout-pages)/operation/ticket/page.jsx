'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

const VIEW = {
  VOICE_TEXT: 'voice-text', // 음성 텍스트 변환 내역
  PURCHASE: 'purchase' // 구매 내역 상세 조회
}

function TicketContent() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const callId = searchParams.get('callId')
  const hideCancel = searchParams.get('hideCancel') === 'true'
  const view = searchParams.get('view') || VIEW.VOICE_TEXT

  if (!brandId || !callId) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography color='text.secondary'>brandId, callId가 필요합니다.</Typography>
      </Box>
    )
  }

  // type: purchase
  // 구매 내역 상세 조회
  if (view === VIEW.PURCHASE) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography variant='h6' sx={{ mb: 2 }}>
          구매 내역 상세 조회
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          brandId: {brandId} / callId: {callId} / hideCancel: {String(hideCancel)}
        </Typography>
        {/* TODO: 실제 구매 내역 상세 API 연동 및 UI */}
      </Box>
    )
  }
  // type: voice-text
  // 음성 텍스트 변환 내역 조회
  else if (view === VIEW.VOICE_TEXT) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography variant='h6' sx={{ mb: 2 }}>
          음성 텍스트 변환 내역
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          brandId: {brandId} / callId: {callId} / hideCancel: {String(hideCancel)}
        </Typography>
        {/* TODO: 실제 음성 텍스트 변환 내역 API 연동 및 UI */}
      </Box>
    )
  }
  // 기본: 잘못된 타입
  else {
    return (
      <Box sx={{ p: 4 }}>
        <Typography color='text.secondary'>No Content</Typography>
      </Box>
    )
  }
}

export default function OperationTicketPage() {
  return (
    <Suspense fallback={<Box sx={{ p: 4 }}>로딩 중...</Box>}>
      <TicketContent />
    </Suspense>
  )
}
