'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid2'
import Typography from '@mui/material/Typography'
import { BaseCard, BaseCardContent } from '@/@brand/components'
import CustomTextField from '@/@core/components/mui/TextField'
import { AgentSearch } from '@/components/forms/AgentSearch'
import { ConsultationType } from '@/components/forms/ConsultationType'
import { SelectTwc } from '@/components/forms/SelectTwc'
import ticketApi from '@/api/ticketApi'
import { TagInput } from '@/components/inputs/TagInput'
import { TiptapEditorField } from '@/components/inputs/TextEditor'

/**
 * ---------------------------------------------------------------------------
 * 본 페이지에서 사용하는 API (용도 · 파라미터)
 * ---------------------------------------------------------------------------
 *
 * ticketApi.getTicketDetails(data)
 *   - 용도: 티켓 단건 조회 (displayId 기준). 상세 화면에 표시할 티켓 데이터 로드.
 *   - 파라미터: { displayId: string } — 쿼리 ?id= 에서 읽은 티켓 dispId
 *   - 호출 시점: 페이지 마운트 시 (dispId 존재 시), dispId 변경 시
 *
 * ---------------------------------------------------------------------------
 */

/** API 응답과 동일한 구조, 문자열은 '' 처리한 초기값 */
function getInitialTicketDetail() {
  return {
    id: null,
    dispId: '',
    displayId: '',
    parentTicketId: null,
    parentTicketDispId: null,
    subTickets: [],
    brandId: null,
    brandName: '',
    cloudBrandId: null,
    customerView: {
      id: null,
      brandId: null,
      name: '',
      phoneNumber: '',
      email: '',
      address: '',
      callKey: null,
      kakaoKey: null,
      naverKey: null,
      webKey: null,
      facebookKey: null,
      mailKey: null,
      csKey: null,
      note: null,
      remarks: '',
      externalLoginId: null
    },
    agentView: {
      id: null,
      name: '',
      loginId: '',
      talkAgentId: null,
      phoneNumber: '',
      email: '',
      approvalStatus: '',
      approvalStatusCode: '',
      brandViews: [],
      parentBrandView: null
    },
    subject: '',
    memo: '',
    priority: '',
    status: '',
    displayStatus: false,
    tags: [],
    ticketIncidents: [],
    taskTypes: [],
    ticketIncomingChannel: '',
    channelId: null,
    summaryCustomData: [],
    iconUrl: '',
    serviceName: null,
    serviceNumber: null,
    createDate: '',
    modifyDate: '',
    parentOrders: [],
    orders: [],
    categories: null,
    isBoardCompleted: false,
    ticketInfo: null
  }
}

const CHANNEL_LIST_BASE = {
  id: 'channel',
  label: '문의채널',
  placeholder: '문의채널을 선택하세요.',
  data: []
}
const TICKET_STATUS_LIST_DATA = {
  id: 'status',
  label: '티켓 상태',
  placeholder: '티켓 상태를 선택하세요.',
  data: [
    { id: 'ACTIVE', name: '활성' },
    { id: 'PENDING', name: '보류' },
    { id: 'INACTIVE', name: '비활성' },
    { id: 'RESOLVED', name: '해결' }
  ]
}
const PRIORITY_LIST_DATA = {
  id: 'priority',
  label: '우선순위',
  placeholder: '우선순위를 선택하세요.',
  data: [
    { id: 'LOW', name: '낮음' },
    { id: 'NORMAL', name: '보통' },
    { id: 'HIGH', name: '높음' },
    { id: 'EMERGENCY', name: '긴급' }
  ]
}

const STORAGE_RETURNING_TO = 'ticketList_returningToList'

export default function TicketDetailPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const dispId = searchParams?.get('id') ?? null
  const fromList = searchParams?.get('fromList') ?? null // 'all' | 'my' — 목록에서 진입 시 뒤로가기 시 해당 목록·페이지 복원

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [ticketDetail, setTicketDetail] = useState(getInitialTicketDetail)
  const [agentIds, setAgentIds] = useState('')
  const [consultationTypeValue, setConsultationTypeValue] = useState('')
  const [consultationTypeIds, setConsultationTypeIds] = useState({
    taskMajorId: null,
    taskMiddleId: null,
    taskMinorId: null
  })

  const [channelListData, setChannelListData] = useState(CHANNEL_LIST_BASE)

  // 수정 폼용 (ticketDetail 로드 시 동기화)
  const [titleValue, setTitleValue] = useState('')
  const [statusValue, setStatusValue] = useState('')
  const [priorityValue, setPriorityValue] = useState('')
  const [memoValue, setMemoValue] = useState('')
  const [contentValue, setContentValue] = useState('')
  const [tags, setTags] = useState([])

  const handleAgentSearchChange = useCallback(payload => {
    if (payload?.agentIds !== undefined) setAgentIds(payload.agentIds ?? '')
  }, [])

  const fetchTicket = useCallback(() => {
    if (!dispId) {
      setError('티켓 ID(dispId)가 없습니다.')
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    ticketApi
      .getTicketDetails({ displayId: dispId })
      .then(res => {
        const data = res?.data?.data ?? res?.data ?? res
        setTicketDetail(data)
      })
      .catch(err => {
        console.error('티켓 상세 조회 실패', err)
        const message = err?.response?.data?.message ?? err?.message ?? '티켓 정보를 불러오는데 실패했습니다.'
        setError(message)
        setTicketDetail(getInitialTicketDetail())
      })
      .finally(() => setLoading(false))
  }, [dispId])

  useEffect(() => {
    ticketApi
      .getTicketEnums()
      .then(res => {
        const list = res?.data?.data?.ticketIncomingChannel ?? []
        setChannelListData(prev => ({
          ...prev,
          data: Array.isArray(list) ? list.map(({ key, value }) => ({ id: key, name: value })) : []
        }))
      })
      .catch(err => {
        // 문의채널 목록은 부가 정보이므로 실패 시 빈 목록 유지. 에러 오버레이 방지를 위해 상세만 로그.
        const msg = err?.response?.data?.message ?? err?.message ?? '문의채널 목록 조회 실패'
        const status = err?.response?.status
        if (process.env.NODE_ENV === 'development') {
          console.warn('[티켓 상세] 문의채널 목록 조회 실패:', status ?? msg)
        }
      })
  }, [])

  useEffect(() => {
    fetchTicket()
  }, [fetchTicket])

  useEffect(() => {
    const agentId = ticketDetail?.agentView?.talkAgentId ?? ticketDetail?.talkAgentId
    if (agentId != null) setAgentIds(String(agentId))
  }, [ticketDetail?.agentView?.talkAgentId, ticketDetail?.talkAgentId])

  // ticketDetail.taskTypes에서 상담유형 초기값 설정 (classification 기준: MAJOR_CLASS, MIDDLE_CLASS, MINOR_CLASS)
  useEffect(() => {
    const taskTypes = ticketDetail?.taskTypes
    if (!Array.isArray(taskTypes) || taskTypes.length === 0) {
      setConsultationTypeIds({ taskMajorId: null, taskMiddleId: null, taskMinorId: null })
      setConsultationTypeValue('')
      return
    }
    const minor = taskTypes.find(t => t.classification === 'MINOR_CLASS')
    const middle = taskTypes.find(t => t.taskTypeId === minor?.parentId)
    const major = taskTypes.find(t => t.taskTypeId === middle?.parentId)
    const ids = {
      taskMajorId: major?.taskTypeId ?? null,
      taskMiddleId: middle?.taskTypeId ?? null,
      taskMinorId: minor?.taskTypeId ?? null
    }
    if (minor?.taskTypeId != null) {
      setConsultationTypeIds(ids)
      setConsultationTypeValue(String(minor.taskTypeId))
    }
  }, [ticketDetail?.taskTypes])

  // 제목·티켓상태·우선순위·메모: ticketDetail 로드 시 수정 폼 초기값 동기화
  useEffect(() => {
    setTitleValue(ticketDetail?.subject ?? '')
    setStatusValue(ticketDetail?.status ?? 'ACTIVE')
    setPriorityValue(ticketDetail?.priority ?? 'NORMAL')
    setMemoValue(ticketDetail?.memo ?? '')
  }, [ticketDetail?.subject, ticketDetail?.status, ticketDetail?.priority, ticketDetail?.memo])

  // 티켓 사건: ticketDetail.ticketIncidents 첫 항목 content 동기화
  useEffect(() => {
    const incidents = ticketDetail?.ticketIncidents
    const firstContent =
      Array.isArray(incidents) && incidents.length > 0
        ? incidents[0]?.content ?? incidents[0]?.html ?? incidents[0]?.body ?? ''
        : ''
    setContentValue(firstContent ?? '')
  }, [ticketDetail?.ticketIncidents])

  // 태그: ticketDetail.tags 기본값 참조 (구조: [{ id, text }])
  useEffect(() => {
    const raw = ticketDetail?.tags
    if (!Array.isArray(raw)) {
      setTags([])
      return
    }
    const list = raw.map(t => (typeof t === 'string' ? t : (t?.text ?? ''))).filter(Boolean)
    setTags(list)
  }, [ticketDetail?.tags])

  const handleBack = useCallback(() => {
    if (fromList === 'all' || fromList === 'my') {
      try {
        sessionStorage.setItem(STORAGE_RETURNING_TO, fromList)
      } catch (_) {}
    }
    router.back()
  }, [router, fromList])

  // 상세 진입 시 플래그 설정 → 브라우저 뒤로가기 시에도 목록에서 복원 가능 (목록 언마운트 시 플래그 제거하므로 다른 경로로 갔다 오면 1페이지)
  useEffect(() => {
    if (fromList === 'all' || fromList === 'my') {
      try {
        sessionStorage.setItem(STORAGE_RETURNING_TO, fromList)
      } catch (_) {}
    }
  }, [fromList])

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 320 }}>
        <CircularProgress />
      </Box>
    )
  }

  const incomingChannelCode =
    ticketDetail?.ticketIncomingChannel || ticketDetail?.ticketIncidents?.[0]?.ticketEvent?.channelName
  const incomingChannelLabel =
    channelListData?.data?.find(item => item.id === incomingChannelCode)?.name || incomingChannelCode || '-'

  // API 연결 확인용: 티켓 데이터 로드 성공. UI는 다음 단계에서 register 참고해 구성
  return (
    <>
      <Grid container direction='column' rowSpacing={6}>
        <Grid size={12}>
          <BaseCard>
            <BaseCardContent>
              <Typography component='h1' variant='h5' sx={{ color: '#E92630', fontWeight: 500 }}>
                {ticketDetail?.dispId ?? '#----'}
              </Typography>
              <Grid container rowSpacing={4} columnSpacing={4} sx={{ mt: 3 }}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField size='small' fullWidth labelText='지점명' placeholder='지점명' disabled />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField
                    size='small'
                    fullWidth
                    labelText='고객명'
                    placeholder='고객명'
                    value={ticketDetail?.customerView?.name || '-'}
                    disabled
                  />
                </Grid>
                <Grid size={{ xs: 12 }} sx={{ display: 'flex', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap' }}>
                  <Box sx={{ flex: 1, minWidth: 200 }}>
                    <CustomTextField
                      size='small'
                      fullWidth
                      labelText='전화번호'
                      placeholder='전화번호'
                      value={ticketDetail?.customerView?.phoneNumber || '-'}
                      disabled
                    />
                  </Box>
                  <Button variant='outlined' color='secondary' size='medium'>
                    문자/알림톡 발송
                  </Button>
                  <Button variant='outlined' color='secondary' size='medium'>
                    설문조사 발송
                  </Button>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <CustomTextField
                    size='small'
                    fullWidth
                    labelText='이메일'
                    placeholder='이메일'
                    value={ticketDetail?.customerView?.email || '-'}
                    disabled
                  />
                </Grid>
                <Grid size={12}>
                  <AgentSearch
                    brandId={ticketDetail?.cloudBrandId}
                    statusValue='ENABLE'
                    agentIdValue={agentIds}
                    statusId='agentStatus'
                    id='agentIds'
                    onChange={handleAgentSearchChange}
                    label='담당자'
                    placeholder='담당자를 선택 또는 검색하세요.'
                    useStatusSelect={false}
                    multiple={false}
                    optionDisplayFormat='nameWithEmail'
                  />
                </Grid>
                <Grid size={12}>
                  <CustomTextField
                    size='small'
                    fullWidth
                    labelText='제목'
                    placeholder='제목'
                    required
                    value={titleValue}
                    maxLength={80}
                    onChange={e => setTitleValue(e.target.value ?? '')}
                  />
                </Grid>
                <Grid size={12}>
                  <CustomTextField
                    size='small'
                    fullWidth
                    labelText='인입채널'
                    placeholder='인입채널'
                    value={incomingChannelLabel}
                    disabled
                  />
                </Grid>
                <Grid size={12}>
                  <ConsultationType
                    value={consultationTypeValue}
                    onChange={setConsultationTypeValue}
                    onCascadeChange={payload =>
                      setConsultationTypeIds({
                        taskMajorId: payload?.taskMajorId ?? null,
                        taskMiddleId: payload?.taskMiddleId ?? null,
                        taskMinorId: payload?.taskMinorId ?? null
                      })
                    }
                    defaultValueCascade={
                      consultationTypeIds.taskMajorId != null &&
                      consultationTypeIds.taskMiddleId != null &&
                      consultationTypeIds.taskMinorId != null
                        ? `${consultationTypeIds.taskMajorId}/${consultationTypeIds.taskMiddleId}/${consultationTypeIds.taskMinorId}`
                        : ''
                    }
                    brandIds={ticketDetail?.cloudBrandId ?? ticketDetail?.brandId}
                    label='상담유형'
                    defaultMode='cascade'
                    showModeToggle={false}
                    disabled={!(ticketDetail?.cloudBrandId ?? ticketDetail?.brandId)}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <SelectTwc
                    listData={TICKET_STATUS_LIST_DATA}
                    value={statusValue}
                    callbackData={payload => setStatusValue(payload?.status ?? 'ACTIVE')}
                  />
                </Grid>

                {/* 우선순위 (기본값: 보통, 상담유형 선택 시 활성화) */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <SelectTwc
                    listData={PRIORITY_LIST_DATA}
                    value={priorityValue}
                    isDisabled={!(ticketDetail?.cloudBrandId ?? ticketDetail?.brandId) || !consultationTypeValue}
                    callbackData={payload => setPriorityValue(payload?.priority ?? 'NORMAL')}
                  />
                </Grid>
                <Grid size={12}>
                  <TagInput value={tags} onChange={setTags} />
                </Grid>
                <Grid size={12}>
                  <CustomTextField
                    size='small'
                    fullWidth
                    labelText='메모'
                    placeholder='메모 내용이 들어갑니다.'
                    maxLength={5000}
                    multiline
                    rows={4}
                    value={memoValue}
                    onChange={e => setMemoValue(e.target.value ?? '')}
                  />
                </Grid>
                <Grid size={12}>
                  <TiptapEditorField
                    label='티켓 사건'
                    value={contentValue}
                    onChange={html => setContentValue(html ?? '')}
                  />
                </Grid>
              </Grid>
            </BaseCardContent>
          </BaseCard>
        </Grid>
      </Grid>
    </>
  )
}
