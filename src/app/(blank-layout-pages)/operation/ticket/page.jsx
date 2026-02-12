'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CustomTextField from '@core/components/mui/TextField'
import { getSttinfoselectForChat } from '@/app/(dashboard)/consultation-desk/chat/_components/externalApiEnv'

/**
 * STT 응답 data 배열을 "상담원: ~~~ / 고객: ~~~" 형태 문자열로 변환
 * @param {Array} data - API 응답 data
 * @returns {string}
 */
function formatSttDataToDisplay(data) {
  if (!Array.isArray(data) || data.length === 0) return ''
  return data
    .map(item => {
      const speaker = item.SNTC_SPKR_CD ?? ''
      const content = item.SNTC_CONT ?? ''
      return `${speaker}: ${content}`
    })
    .join('\n')
}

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

  const [voiceTextContent, setVoiceTextContent] = useState('')
  const [voiceTextLoading, setVoiceTextLoading] = useState(false)

  useEffect(() => {
    if (view !== VIEW.VOICE_TEXT || !callId) return
    let cancelled = false
    setVoiceTextLoading(true)
    getSttinfoselectForChat(String(callId))
      .then(res => {
        if (cancelled) return
        const data = res?.data
        setVoiceTextContent(formatSttDataToDisplay(data ?? []))
      })
      .catch(() => {
        if (!cancelled) setVoiceTextContent('')
      })
      .finally(() => {
        if (!cancelled) setVoiceTextLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [callId, view])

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
  if (view === VIEW.VOICE_TEXT) {
    return (
      <Box sx={{ p: 4 }}>
        <Box sx={{ pb: 3 }}>
          <Typography variant='body1Medium' color='text.primary'>
            음성 텍스트 변환 내역
          </Typography>
        </Box>
        <CustomTextField
          fullWidth
          name='voiceTextHistory'
          placeholder={voiceTextLoading ? '로딩 중...' : '음성 텍스트 변환 내역'}
          multiline
          rows={20.3}
          value={voiceTextContent}
          InputProps={{
            readOnly: true
          }}
        />
      </Box>
    )
  }
  // 기본: 잘못된 타입
  return (
    <Box sx={{ p: 4 }}>
      <Typography color='text.secondary'>No Content</Typography>
    </Box>
  )
}

export default function OperationTicketPage() {
  return (
    <Box sx={{ alignSelf: 'start', justifySelf: 'start', width: '100%' }}>
      <Suspense fallback={<Box sx={{ p: 3 }}>로딩 중...</Box>}>
        <TicketContent />
      </Suspense>
    </Box>
  )
}
