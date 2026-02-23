'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CustomTextField from '@core/components/mui/TextField'
import { getSttinfoselect, getSalesProductInfo } from '@/api/himart/offlineApi'
import Chip from '@mui/material/Chip'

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

const BaseInfoItem = ({ label, value, contentColor = 'text.secondary' }) => {
  return (
    <div className='flex flex-row gap-3'>
      <Box sx={{ width: '80px', minWidth: '80px', flexShrink: 0 }}>
        <Typography variant='body2Medium' color='text.primary'>
          {label}
        </Typography>
      </Box>
      <Typography variant='body2' color={contentColor}>
        {value}
      </Typography>
    </div>
  )
}

const BaseInfoItemGroup = ({ label, value, contentColor = 'text.secondary' }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        paddingTop: '10px',
        paddingBottom: '15px',
        borderBottom: '1px solid',
        borderColor: 'divider'
      }}
    >
      <div className='inline-flex w-fit px-6 py-[5px]'>
        <Chip label={label} size='small' />
      </div>
      <div className='flex flex-col gap-[7px] px-6'>
        <BaseInfoItem label={label} value={value} contentColor={contentColor} />
        <BaseInfoItem label={label} value={value} contentColor={contentColor} />
        <BaseInfoItem label={label} value={value} contentColor={contentColor} />
      </div>
    </Box>
  )
}

const VIEW = {
  VOICE_TEXT: 'voice-text', // 음성 텍스트 변환 내역
  PURCHASE: 'purchase', // 구매 내역 상세 조회
  SALES_TALK: 'salesTalk' // 세일즈톡 (AI 키워드/내용)
}

function TicketContent() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const callId = searchParams.get('callId')
  const prdId = searchParams.get('prdId')
  const hideCancel = searchParams.get('hideCancel') === 'true'
  const view = searchParams.get('view') || VIEW.VOICE_TEXT

  const [voiceTextContent, setVoiceTextContent] = useState('')
  const [voiceTextLoading, setVoiceTextLoading] = useState(false)
  const [salesTalkLoading, setSalesTalkLoading] = useState(false)
  const [salesTalkData, setSalesTalkData] = useState(null)

  useEffect(() => {
    if (view !== VIEW.VOICE_TEXT || !callId) return
    let cancelled = false
    setVoiceTextLoading(true)
    getSttinfoselect(String(callId))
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

  useEffect(() => {
    if (view !== VIEW.SALES_TALK || !prdId) return
    let cancelled = false
    setSalesTalkLoading(true)
    setSalesTalkData(null)
    getSalesProductInfo(String(prdId))
      .then(res => {
        if (cancelled) return
        const data = res?.data
        setSalesTalkData(Array.isArray(data) && data.length > 0 ? data[0] : null)
      })
      .catch(() => {
        if (!cancelled) setSalesTalkData(null)
      })
      .finally(() => {
        if (!cancelled) setSalesTalkLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [view, prdId])

  // type: salesTalk — prdId만 있으면 됨 (brandId/callId 불필요)
  if (view === VIEW.SALES_TALK) {
    if (!prdId) {
      return (
        <Box sx={{ p: 4 }}>
          <Typography color='text.secondary'>상품 ID(prdId)가 필요합니다.</Typography>
        </Box>
      )
    }
    if (salesTalkLoading) {
      return (
        <Box sx={{ p: 4 }}>
          <Typography color='text.secondary'>로딩 중...</Typography>
        </Box>
      )
    }
    const item = salesTalkData
    return (
      <Box sx={{ p: 4 }}>
        <Box sx={{ pb: 3 }}>
          <Typography variant='body1Medium' color='text.primary'>
            Sales Talk
          </Typography>
        </Box>
        {item ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
              <Typography variant='subtitle2' color='text.secondary' sx={{ mb: 1 }}>
                AI 키워드
              </Typography>
              <Typography variant='body2' color='text.primary'>
                {item.AI_KEY_WORD ?? '-'}
              </Typography>
            </Box>
            <Box>
              <Typography variant='subtitle2' color='text.secondary' sx={{ mb: 1 }}>
                AI 내용
              </Typography>
              <Typography
                variant='body2'
                color='text.primary'
                component='pre'
                sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
              >
                {item.AI_CNTT ?? '-'}
              </Typography>
            </Box>
          </Box>
        ) : (
          <Typography color='text.secondary'>데이터가 없습니다.</Typography>
        )}
      </Box>
    )
  }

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
      <Box>
        <div className='flex flex-row gap-2 justify-between pt-3 pb-[6px] pl-6 pr-3'>
          <Typography variant='body1Medium' color='text.primary'>
            상세 구매 정보
          </Typography>
          <Chip variant='outlined' size='small' label='영수증 확인' clickable />
        </div>
        <Box
          sx={{
            py: '20px',
            px: 6,
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
          }}
        >
          <div className='flex flex-row gap-3 items-center'>
            <Box
              component='img'
              src='https://picsum.photos/80/80?random=1'
              alt='product image'
              sx={{
                width: 80,
                height: 80,
                objectFit: 'cover',
                border: '1px solid',
                borderColor: 'secondary.200',
                borderRadius: 1,
                flexShrink: 0
              }}
            />
            <div className='flex flex-col'>
              <Typography variant='body2Medium' color='text.primary'>
                신일전자
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                신일전자 기계식 선풍기
              </Typography>
              <Typography variant='body2' color='text.disabled'>
                SIF-EP14CA
              </Typography>
            </div>
          </div>
          <div className='flex flex-col gap-[5px]'>
            <BaseInfoItem label='주문 날짜' value='2026-02-12' contentColor='action.active' />
            <BaseInfoItem label='주문 번호' value='1234567890' contentColor='action.active' />
            <BaseInfoItem label='주문 상태' value='주문 완료' contentColor='action.active' />
          </div>
        </Box>
        <div>
          <BaseInfoItemGroup label='주문 날짜' value='2026-02-12' contentColor='action.active' />
          <BaseInfoItemGroup label='주문 번호' value='1234567890' contentColor='action.active' />
          <BaseInfoItemGroup label='주문 상태' value='주문 완료' contentColor='action.active' />
        </div>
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
    <Box>
      <Typography color='text.secondary'>No Content</Typography>
    </Box>
  )
}

export default function OperationTicketPage() {
  return (
    <Box sx={{ alignSelf: 'start', justifySelf: 'start', width: '100%' }}>
      <Suspense fallback={<Box>로딩 중...</Box>}>
        <TicketContent />
      </Suspense>
    </Box>
  )
}
