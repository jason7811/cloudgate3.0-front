import { useState, useCallback, useMemo, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { useRightMenuController } from '../../shared'
import { Box, Button, Typography } from '@mui/material'
import api from '@/api/deskApi'
import BaseInfoItem from '../ui/BaseInfoItem'
import FormControlLabel from '@mui/material/FormControlLabel'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import ConsultationType from '@/components/forms/ConsultationType/ConsultationType'
import Chip from '@mui/material/Chip'
import CustomTextField from '@/@core/components/mui/TextField'

const RADIO_OPTIONS = [1, 2, 3, 4, 5]

/** 상담 유형 필드 설정 */
const COUNSEL_TYPE_ITEM = {
  id: 'counselType',
  label: '상담 유형',
  cascadeOptions: undefined,
  defaultMode: 'cascade'
}

const MAX_TAGS = 20
const MAX_TAG_LENGTH = 20

const CounselNoteView = () => {
  const { roomDetail, chatRoomId } = useRightMenuController()
  const agentId = useSelector(state => state.userInfo?.info?.agentId)

  const tagInputRef = useRef(null)
  const measureRef = useRef(null)
  const isProcessingRef = useRef(false)

  // 고객 평가 라디오 (1~5)
  const [selected, setSelected] = useState('')

  // 상담 유형 등 폼 필드 값 (ConsultationType 등에서 사용)
  const [searchData, setSearchData] = useState({ [COUNSEL_TYPE_ITEM.id]: '' })

  // 상담 메모
  const [description, setDescription] = useState('')

  // 태그 (TemplateEditView와 동일 방식)
  const [tags, setTags] = useState([])
  const [tagInput, setTagInput] = useState('')
  const [inputWidth, setInputWidth] = useState(60)

  const [saving, setSaving] = useState(false)
  const [inferenceLoading, setInferenceLoading] = useState(false)
  const [inferenceSummary, setInferenceSummary] = useState(null)
  const [inferenceSummaryLoading, setInferenceSummaryLoading] = useState(false)

  // AI 상담 요약 조회 (getInferenceSummary - URL에 챗룸아이디만)
  useEffect(() => {
    if (chatRoomId == null) {
      setInferenceSummary(null)
      return
    }
    let cancelled = false
    setInferenceSummaryLoading(true)
    api
      .AIInference()
      .getInferenceSummary({ chatRoomId, sendData: {} })
      .then(res => {
        if (cancelled) return
        const raw = res?.data?.data ?? res?.data?.content ?? res?.data
        const text =
          typeof raw === 'string' ? raw : (raw?.summary ?? raw?.content ?? raw?.inferenceSummary ?? raw?.text ?? '')
        setInferenceSummary(text || null)
      })
      .catch(() => {
        if (!cancelled) setInferenceSummary(null)
      })
      .finally(() => {
        if (!cancelled) setInferenceSummaryLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [chatRoomId])

  useEffect(() => {
    if (measureRef.current) {
      const width = measureRef.current.offsetWidth
      setInputWidth(Math.max(60, width + 16))
    }
  }, [tagInput])

  const handleSelectChange = useCallback(patch => {
    setSearchData(prev => ({ ...prev, ...patch }))
  }, [])

  const handleDeleteTag = useCallback(tagToDelete => {
    setTags(prev => prev.filter(tag => tag !== tagToDelete))
  }, [])

  const handleTagInputChange = useCallback(e => {
    if (!isProcessingRef.current) setTagInput(e.target.value)
  }, [])

  const handleTagKeyDown = useCallback(
    e => {
      if (e.key === 'Enter') {
        e.preventDefault()
        e.stopPropagation()
        isProcessingRef.current = true
        const trimmedTag = tagInput.trim()
        if (trimmedTag && !tags.includes(trimmedTag) && tags.length < MAX_TAGS) {
          setTags(prev => [...prev, trimmedTag])
        }
        setTagInput('')
        setTimeout(() => {
          isProcessingRef.current = false
          tagInputRef.current?.focus()
        }, 0)
      }
    },
    [tagInput, tags]
  )

  // 현재 방의 브랜드 id 배열 (ConsultationType API용)
  const effectiveBrandIds = useMemo(() => (roomDetail?.brand?.id ? [roomDetail.brand.id] : []), [roomDetail?.brand?.id])

  const getItemDisabled = useCallback(() => false, [])

  // AI 상담 요약 요청 (URL 경로에 챗룸아이디: /api/v4/chat-rooms/{chatRoomId}/inference)
  const handleAiSummaryClick = useCallback(async () => {
    if (chatRoomId == null) return
    setInferenceLoading(true)
    try {
      await api.AIInference().postInference({ chatRoomId, sendData: {} })
      // 성공 후 요약 다시 조회
      const res = await api.AIInference().getInferenceSummary({ chatRoomId, sendData: {} })
      const raw = res?.data?.data ?? res?.data?.content ?? res?.data
      const text =
        typeof raw === 'string' ? raw : (raw?.summary ?? raw?.content ?? raw?.inferenceSummary ?? raw?.text ?? '')
      setInferenceSummary(text || null)
    } catch (err) {
      console.error('AI 상담 요약 요청 실패:', err)
    } finally {
      setInferenceLoading(false)
    }
  }, [chatRoomId])

  // 상담 요약 저장 (postSummary)
  const handleSave = useCallback(async () => {
    if (chatRoomId == null || agentId == null) return
    const rawType = searchData[COUNSEL_TYPE_ITEM.id]
    const brandCounselTypeId =
      rawType == null || rawType === ''
        ? null
        : typeof rawType === 'string' && rawType.includes('/')
          ? Number(rawType.split('/').pop()) || null
          : Number(rawType) || null
    const sendData = {
      agentId: Number(agentId),
      aiBrandCounselTypeId: null,
      aiSummary: null,
      aiTags: null,
      brandCounselTypeId,
      chatRoomId: Number(chatRoomId),
      counselBrandId: null,
      description: (description ?? '').trim() || '',
      ratingScore: selected ? Number(selected) : null,
      summaryCustomValues: null,
      tags: Array.isArray(tags) ? tags : []
    }
    setSaving(true)
    try {
      await api.chatRoomTab().postSummary({ sendData })
      // 성공 시 필요하면 토스트/초기화 등
    } catch (err) {
      console.error('상담 요약 저장 실패:', err)
    } finally {
      setSaving(false)
    }
  }, [chatRoomId, agentId, searchData, description, selected, tags])

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
        <div className='flex flex-col gap-1'>
          <BaseInfoItem
            label='지점명'
            content={
              <Typography color='text.primary' variant='body2'>
                {roomDetail?.brand?.name}
              </Typography>
            }
          />
          <BaseInfoItem
            label='고객 평가'
            content={
              <RadioGroup value={selected} onChange={(e, v) => setSelected(v)} row sx={{ gap: 1 }}>
                {RADIO_OPTIONS.map(n => (
                  <FormControlLabel key={n} value={String(n)} control={<Radio />} label={String(n)} />
                ))}
              </RadioGroup>
            }
          />
        </div>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px', pt: '10px', pb: '20px', px: 6 }}>
          <div className='flex flex-col gap-1'>
            <Typography variant='InputLabel' color='text.subtitle'>
              AI 상담 요약
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '155px',
                border: '1px solid var(--mui-palette-customColors-inputBorder)',
                borderRadius: '6px',
                padding: '10px'
              }}
            >
              {inferenceSummaryLoading ? (
                <Typography color='text.subtitle' variant='InputLabel'>
                  불러오는 중…
                </Typography>
              ) : inferenceSummary ? (
                <Typography
                  color='text.primary'
                  variant='body2'
                  sx={{ whiteSpace: 'pre-wrap', textAlign: 'left', width: '100%' }}
                >
                  {inferenceSummary}
                </Typography>
              ) : (
                <Typography color='text.subtitle' variant='InputLabel'>
                  AI 상담 요약 버튼을 눌러 상담 내용을 확인해보세요.
                </Typography>
              )}
            </Box>
          </div>
          <Button
            variant='tonal'
            color='primary'
            size='small'
            fullWidth
            disabled={inferenceLoading || chatRoomId == null || !roomDetail?.brand?.id}
            onClick={handleAiSummaryClick}
            startIcon={<i className='tabler-checkup-list' />}
          >
            {inferenceLoading ? '요청 중…' : 'AI 상담 요약'}
          </Button>
          {/* <CustomTextField
          fullWidth
          name='aiCounselSummary'
          placeholder='AI 상담 요약'
          multiline
          rows={6}
          InputProps={{ readOnly: true }}
        /> */}
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, py: '10px' }}>
          <BaseInfoItem
            label='AI 추천 유형'
            content={
              <div className='flex flex-row gap-2 w-full'>
                <Button variant='outlined' color='primary' size='small' fullWidth>
                  배송지
                </Button>
                <Button variant='outlined' color='primary' size='small' fullWidth>
                  변경
                </Button>
                <Button variant='outlined' color='primary' size='small' fullWidth>
                  요청
                </Button>
              </div>
            }
          />
          <BaseInfoItem
            label='상담 유형'
            required
            content={
              <ConsultationType
                value={searchData[COUNSEL_TYPE_ITEM.id] ?? ''}
                onChange={v => handleSelectChange({ [COUNSEL_TYPE_ITEM.id]: v })}
                brandIds={effectiveBrandIds}
                label={COUNSEL_TYPE_ITEM.label ?? '상담 유형'}
                cascadeOptions={COUNSEL_TYPE_ITEM.cascadeOptions}
                defaultMode={COUNSEL_TYPE_ITEM.defaultMode ?? 'cascade'}
                disabled={getItemDisabled(COUNSEL_TYPE_ITEM) || !effectiveBrandIds?.length}
              />
            }
          />
          <BaseInfoItem
            label='태그'
            alignItems='start'
            content={
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', position: 'relative' }}>
                <span
                  ref={measureRef}
                  style={{
                    position: 'absolute',
                    visibility: 'hidden',
                    whiteSpace: 'pre',
                    fontSize: '13px',
                    fontFamily: 'inherit'
                  }}
                >
                  {tagInput || '태그 입력'}
                </span>
                <Chip
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <input
                        ref={tagInputRef}
                        value={tagInput}
                        onChange={handleTagInputChange}
                        onKeyDown={handleTagKeyDown}
                        placeholder='태그 입력'
                        maxLength={MAX_TAG_LENGTH}
                        style={{
                          border: 'none',
                          outline: 'none',
                          background: 'transparent',
                          fontSize: '13px',
                          color: 'inherit',
                          width: `${inputWidth}px`,
                          minWidth: '65px'
                        }}
                      />
                      <i
                        className='tabler-edit'
                        style={{ fontSize: '16px', color: 'var(--mui-palette-text-secondary)' }}
                      />
                    </Box>
                  }
                  variant='outlined'
                  sx={{
                    height: '24px',
                    width: 'fit-content',
                    minWidth: '100px',
                    '& .MuiChip-label': { padding: '0 8px' }
                  }}
                />
                {tags.map((tag, index) => (
                  <Chip
                    key={`${tag}-${index}`}
                    label={tag}
                    variant='tonal'
                    sx={{ height: '24px' }}
                    onDelete={() => handleDeleteTag(tag)}
                  />
                ))}
              </Box>
            }
          />
        </Box>
        <div className='flex flex-col gap-2 pt-[10px] pb-[20px] px-6'>
          <CustomTextField
            fullWidth
            labelText='상담 메모'
            value={description}
            onChange={e => setDescription(e.target.value)}
            maxLength={5000}
            placeholder='상담 메모를 입력하세요'
            multiline
            rows={6}
          />
        </div>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', px: 6, py: 3 }}>
        <Button
          variant='contained'
          color='primary'
          size='small'
          fullWidth
          disabled={saving || chatRoomId == null || agentId == null}
          onClick={handleSave}
        >
          {saving ? '저장 중…' : '저장'}
        </Button>
      </Box>
    </>
  )
}

export default CounselNoteView
