'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useSelector } from 'react-redux'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import Grid from '@mui/material/Grid2'
import { BaseCard, BaseCardContent } from '@/@brand/components'
import CustomAutocomplete from '@/@core/components/mui/Autocomplete'
import CustomTextField from '@/@core/components/mui/TextField'
import { TiptapEditorField } from '@/components/inputs/TextEditor'
import { AgentSearch } from '@/components/forms/AgentSearch'
import { ConsultationType } from '@/components/forms/ConsultationType'
import { SelectTwc } from '@/components/forms/SelectTwc'
import { TagInput } from '@/components/inputs/TagInput'
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import { AlertTwc, useAlert } from '@/components/dialog/AlertTwc'
import { validateEmail } from '@/utils/validation/validator'
import ticketApi from '@/api/ticketApi'

/**
 * 전화번호 드롭다운에 표시·선택 가능한 최대 옵션 개수.
 * 필터(검색)는 API에서 받은 전체 건수에 대해 이루어지나, 목록에 보이고 선택 가능한 건 이 개수만큼만 표시됨.
 * 38k+ 건인 경우 이 값을 너무 크게 하면 드롭다운 렌더링이 느려질 수 있음. 전체 검색이 필요하면 서버 검색 API 도입 권장.
 */
const PHONE_OPTIONS_DISPLAY_LIMIT = 500

/** 문의채널 SelectTwc용 listData 기본 구조 (data는 getTicketEnums API의 data.ticketIncomingChannel로 설정) */
const CHANNEL_LIST_BASE = {
  id: 'channel',
  label: '문의채널',
  placeholder: '문의채널을 선택하세요.',
  data: []
}

/** 티켓 상태 SelectTwc용 listData: 활성, 보류, 비활성, 해결 */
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

/** 우선순위 SelectTwc용 listData: 낮음, 보통, 높음, 긴급 */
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

/**
 * ---------------------------------------------------------------------------
 * 본 페이지에서 사용하는 API 목록 (용도 · 파라미터)
 * ---------------------------------------------------------------------------
 *
 * 1. ticketApi.getTicketEnums()
 *    - 용도: 문의채널 셀렉트 옵션 조회. 응답 data.ticketIncomingChannel을 문의채널 목록으로 사용.
 *    - 파라미터: 없음
 *    - 호출 시점: 페이지 마운트 시 1회 (useEffect [])
 *
 * 2. ticketApi.getTicketEvents(data)
 *    - 용도: 선택한 문의채널에 해당하는 티켓 이벤트(티켓사건) 목록 조회. 티켓사건 셀렉트 옵션 및 선택 시 사건 내용 적용에 사용.
 *    - 파라미터: { channelName?: string } — 문의채널 코드 (미전달 시 기본 'TALK'). 서버에 page=1, size=100 고정 전달.
 *    - 호출 시점: channelValue(문의채널) 변경 시
 *
 * 3. ticketApi.getCustomersByBrand(data [, params])
 *    - 용도: 선택한 지점(브랜드) 소속 고객 목록 조회. 전화번호(고객) Autocomplete 옵션으로 사용. 고객 등록 성공 후 목록 갱신에도 사용.
 *    - 파라미터: data — { brandId: string|number } (필수). params — { size?: number } (선택, 기본 9999999)
 *    - 호출 시점: brandValue.id(지점) 변경 시, registerCustomer 성공 후 목록 재조회
 *
 * 4. ticketApi.registerCustomer(data)
 *    - 용도: 신규 고객 등록 (고객 등록 다이얼로그에서 확인 시).
 *    - 파라미터 (body): { brandId, email, name, phoneNumber } — brandId: 지점 ID, email/name/phoneNumber: 고객 정보
 *    - 호출 시점: 고객 등록 다이얼로그에서 유효성 통과 후 확인 클릭 시
 *
 * 5. ticketApi.registerTickets(data)
 *    - 용도: 신규 티켓 등록 (저장 버튼 클릭 시).
 *    - 파라미터 (body): getRegisterTicketsPayload() 반환값. 주요 필드 — talkBrandId, customerId, talkAgentId, subject,
 *      taskMajorId, taskMiddleId, taskMinorId, ticketStatus, ticketPriority, tags, memo, eventCode, incidentContent,
 *      modifyBy, cgCategoryId, channelId, counselCgBrandId, customerRemarks, summaryCustomData
 *    - 호출 시점: 저장 버튼 클릭 시 (필수값: 지점, 제목, 문의채널, 티켓사건 입력 시에만 활성화)
 *
 * ---------------------------------------------------------------------------
 */

/**
 * 티켓 등록 페이지 (addRow 버튼 이동 대상)
 */
export default function TicketRegisterPage() {
  const router = useRouter()
  const brandInfos = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? [])
  const currentAgentId = useSelector(state => state.userInfo?.info?.agentId ?? null)
  const brandOptions = useMemo(() => brandInfos.map(b => ({ id: b.id, name: b.name })), [brandInfos])

  const [brandValue, setBrandValue] = useState(null)
  const [channelValue, setChannelValue] = useState('')
  const [statusValue, setStatusValue] = useState('ACTIVE')
  const [priorityValue, setPriorityValue] = useState('LOW')
  const [titleValue, setTitleValue] = useState('')
  const [memoValue, setMemoValue] = useState('')
  const [phoneValue, setPhoneValue] = useState(null)
  const [phoneOptions, setPhoneOptions] = useState([])
  const [phoneInputValue, setPhoneInputValue] = useState('')
  const [agentIds, setAgentIds] = useState('')
  const [consultationTypeValue, setConsultationTypeValue] = useState('')
  const [consultationTypeIds, setConsultationTypeIds] = useState({
    taskMajorId: null,
    taskMiddleId: null,
    taskMinorId: null
  })
  const [tags, setTags] = useState([])
  const [channelEvents, setChannelEvents] = useState([])
  const [ticketEventValue, setTicketEventValue] = useState('')
  const [contentValue, setContentValue] = useState('')
  const [customerDialogOpen, setCustomerDialogOpen] = useState(false)
  const [dialogName, setDialogName] = useState('')
  const [dialogContact, setDialogContact] = useState('')
  const [dialogEmail, setDialogEmail] = useState('')
  const [dialogEmailError, setDialogEmailError] = useState('')
  const [customerRegisterLoading, setCustomerRegisterLoading] = useState(false)
  const [channelListData, setChannelListData] = useState(CHANNEL_LIST_BASE)
  const [confirmOverwriteOpen, setConfirmOverwriteOpen] = useState(false)
  const [pendingTicketEvent, setPendingTicketEvent] = useState(null) // { id, content } 티켓사건 덮어쓰기 대기
  const [saveLoading, setSaveLoading] = useState(false)
  const [navigateBackAfterAlert, setNavigateBackAfterAlert] = useState(false)
  const { alertOpen, alertMessage, showAlert, closeAlert } = useAlert()

  // 문의채널 목록 API (getTicketEnums → data.ticketIncomingChannel 사용)
  useEffect(() => {
    ticketApi
      .getTicketEnums()
      .then(res => {
        const list = res?.data?.data?.ticketIncomingChannel ?? []
        setChannelListData(prev => ({
          ...prev,
          data: list.map(({ key, value }) => ({ id: key, name: value }))
        }))
      })
      .catch(err => {
        console.error('문의채널 목록 조회 실패', err)
      })
  }, [])

  // 문의채널 선택 시 해당 채널 티켓 이벤트 목록 API 호출
  useEffect(() => {
    if (!channelValue) {
      setChannelEvents([])
      setTicketEventValue('')
      return
    }
    setTicketEventValue('')
    ticketApi
      .getTicketEvents({ channelName: channelValue })
      .then(res => {
        const body = res?.data ?? {}
        const list = Array.isArray(body?.data) ? body.data : []
        setChannelEvents(list)
      })
      .catch(err => {
        console.error('티켓 이벤트 목록 조회 실패', err)
        setChannelEvents([])
      })
  }, [channelValue])

  // 티켓사건 셀렉트용 listData: API 파라미터(channelValue)와 channelName이 일치하는 항목만, id=type, name=description
  const ticketEventListData = useMemo(
    () => ({
      id: 'ticketEvent',
      label: '티켓사건',
      placeholder: '티켓사건을 선택하세요.',
      data:
        channelEvents
          ?.filter(item => item?.channelName === channelValue)
          ?.map(item => ({ id: item.type, name: item.description })) ?? []
    }),
    [channelEvents, channelValue]
  )

  // 선택한 티켓사건의 설명을 Tiptap HTML로 반환
  const getEventContentHtml = useCallback(
    eventId => {
      const ev = channelEvents?.find(e => e?.channelName === channelValue && String(e?.type) === String(eventId))
      const text = ev?.description ?? ''
      return text ? `<p>${text}</p>` : ''
    },
    [channelEvents, channelValue]
  )

  // 티켓사건 선택 시: 기존 티켓 사건 내용이 있으면 확인 후 덮어쓰기, 없으면 바로 적용. 셀렉트 값은 항목 변경 시점에 반영.
  const handleTicketEventChange = useCallback(
    payload => {
      const newVal = payload?.ticketEvent ?? ''
      if (!newVal) {
        setTicketEventValue('')
        setContentValue('')
        return
      }
      setTicketEventValue(newVal) // 셀렉트는 항상 새 값으로 변경 (확인/취소와 무관)
      const hasContent = (contentValue ?? '').replace(/<[^>]*>/g, '').trim().length > 0
      if (hasContent) {
        setPendingTicketEvent({ id: newVal, content: getEventContentHtml(newVal) })
        setConfirmOverwriteOpen(true)
      } else {
        setContentValue(getEventContentHtml(newVal))
      }
    },
    [contentValue, getEventContentHtml]
  )

  // 확인: 에디터 내용을 새 티켓사건 설명으로 덮어씀. 취소: 에디터는 그대로 두고 다이얼로그만 닫음.
  const handleConfirmOverwrite = useCallback(
    buttonName => {
      if (buttonName === 'ok' && pendingTicketEvent) {
        setContentValue(pendingTicketEvent.content)
      }
      setPendingTicketEvent(null)
      setConfirmOverwriteOpen(false)
    },
    [pendingTicketEvent]
  )

  // 지점 선택 시 해당 브랜드 고객 목록 API 호출 (최대 1000건만 요청해 화면 멈춤 방지)
  useEffect(() => {
    if (!brandValue?.id) {
      setPhoneOptions([])
      return
    }
    ticketApi
      .getCustomersByBrand({ brandId: brandValue.id })
      .then(res => {
        const body = res?.data ?? {}
        const raw = Array.isArray(body?.data) ? body.data : Array.isArray(body) ? body : []
        const list = raw.filter(item => item?.phoneNumber != null && String(item.phoneNumber).trim() !== '')
        setPhoneOptions(list)
      })
      .catch(err => {
        console.error('고객 목록 조회 실패', err)
        setPhoneOptions([])
      })
  }, [brandValue?.id])

  // 지점 선택 시 담당자에 로그인한 본인을 기본 선택
  useEffect(() => {
    if (brandValue?.id && currentAgentId != null) {
      setAgentIds(String(currentAgentId))
    }
  }, [brandValue?.id, currentAgentId])

  const getPhoneOptionLabel = option => option?.phoneNumber ?? option?.name ?? option?.label ?? ''

  const handleAgentSearchChange = useCallback(payload => {
    if (payload?.agentIds !== undefined) setAgentIds(payload.agentIds ?? '')
  }, [])

  // 전화번호 옵션: 입력값으로 필터 + 최대 N개만 표시해 드롭다운 렌더링 부하 감소
  const handleCloseCustomerDialog = useCallback(() => {
    setCustomerDialogOpen(false)
    setDialogName('')
    setDialogContact('')
    setDialogEmail('')
    setDialogEmailError('')
  }, [])

  // 이메일 실시간 검증 (change: 값·에러 갱신, blur: 에러만 재검증)
  const handleDialogEmail = useCallback(
    e => {
      const v = e.type === 'change' ? (e.target.value ?? '') : dialogEmail
      if (e.type === 'change') setDialogEmail(v)
      setDialogEmailError(validateEmail(v))
    },
    [dialogEmail]
  )

  const isCustomerDialogValid = useMemo(() => {
    const nameOk = (dialogName ?? '').trim().length > 0 && (dialogName ?? '').trim().length <= 50
    const contactOk = (dialogContact ?? '').length > 0 && (dialogContact ?? '').length <= 20
    const emailOk = !dialogEmailError && validateEmail(dialogEmail) === ''
    return nameOk && contactOk && emailOk
  }, [dialogName, dialogContact, dialogEmail, dialogEmailError])

  const handleConfirmCustomer = useCallback(() => {
    if (!brandValue?.id || !isCustomerDialogValid || customerRegisterLoading) return
    const payload = {
      brandId: brandValue.id,
      email: (dialogEmail ?? '').trim(),
      name: (dialogName ?? '').trim(),
      phoneNumber: (dialogContact ?? '').trim()
    }
    setCustomerRegisterLoading(true)
    ticketApi
      .registerCustomer(payload)
      .then(() => {
        handleCloseCustomerDialog()
        showAlert({ message: '고객이 정상적으로 등록되었습니다.' })
        ticketApi.getCustomersByBrand({ brandId: brandValue.id }).then(res => {
          const body = res?.data ?? {}
          const raw = Array.isArray(body?.data) ? body.data : Array.isArray(body) ? body : []
          const list = raw.filter(item => item?.phoneNumber != null && String(item.phoneNumber).trim() !== '')
          setPhoneOptions(list)
        })
      })
      .catch(err => {
        console.error('고객 등록 실패', err)
      })
      .finally(() => setCustomerRegisterLoading(false))
  }, [
    brandValue?.id,
    isCustomerDialogValid,
    customerRegisterLoading,
    dialogEmail,
    dialogName,
    dialogContact,
    handleCloseCustomerDialog,
    showAlert
  ])

  const filteredPhoneOptions = useMemo(() => {
    const label = opt => opt?.phoneNumber ?? ''
    const keyword = (phoneInputValue ?? '').trim().toLowerCase()
    if (!keyword) return phoneOptions.slice(0, PHONE_OPTIONS_DISPLAY_LIMIT)
    const filtered = phoneOptions.filter(opt => label(opt).toLowerCase().includes(keyword))
    return filtered.slice(0, PHONE_OPTIONS_DISPLAY_LIMIT)
  }, [phoneOptions, phoneInputValue])

  // 저장 버튼 활성화: 필수값(지점명, 제목, 문의채널, 티켓사건)이 모두 입력된 경우
  const isSaveEnabled = useMemo(() => {
    const hasBrand = !!brandValue?.id
    const hasTitle = (titleValue ?? '').trim().length > 0
    const hasChannel = (channelValue ?? '').trim().length > 0
    const hasTicketEvent = (ticketEventValue ?? '').trim().length > 0
    return hasBrand && hasTitle && hasChannel && hasTicketEvent
  }, [brandValue?.id, titleValue, channelValue, ticketEventValue])

  // API 호출 없이 전송 예정 파라미터만 생성 (저장 클릭 시 확인용)
  const getRegisterTicketsPayload = useCallback(() => {
    const talkAgentId = agentIds != null && String(agentIds).trim() !== '' ? Number(agentIds) || agentIds : null
    // 티켓사건: type이 아닌 code 사용, 소수점 있으면 정수로 변환
    const selectedEvent = channelEvents?.find(
      e => e?.channelName === channelValue && String(e?.type) === String(ticketEventValue)
    )
    const eventCode = selectedEvent?.code != null ? Math.floor(Number(selectedEvent.code)) : null
    return {
      // 폼 필드 순
      talkBrandId: brandValue?.id ?? null, // 지점(브랜드) ID
      customerId: phoneValue?.id ?? null, // 전화번호 선택 고객 ID
      talkAgentId: talkAgentId ?? null, // 담당자 상담사 ID
      subject: (titleValue ?? '').trim() || null, // 제목
      taskMajorId: consultationTypeIds.taskMajorId ?? null, // 상담유형 대분류
      taskMiddleId: consultationTypeIds.taskMiddleId ?? null, // 상담유형 중분류
      taskMinorId: consultationTypeIds.taskMinorId ?? null, // 상담유형 소분류
      ticketStatus: statusValue || null, // 티켓 상태 (ACTIVE, PENDING, …)
      ticketPriority: priorityValue || null, // 우선순위 (LOW, NORMAL, …)
      tags: Array.isArray(tags) ? tags : [], // 태그
      memo: (memoValue ?? '').trim() || null, // 메모
      eventCode, // 티켓사건 code (정수)
      incidentContent: (contentValue ?? '').trim() || null, // 티켓 사건 입력 내용
      modifyBy: currentAgentId ?? null, // 로그인 상담사 ID
      // 고정값 (null / [])
      cgCategoryId: null,
      channelId: null,
      counselCgBrandId: null,
      customerRemarks: null,
      summaryCustomData: []
    }
  }, [
    statusValue,
    priorityValue,
    agentIds,
    phoneValue?.id,
    ticketEventValue,
    channelEvents,
    channelValue,
    contentValue,
    memoValue,
    currentAgentId,
    titleValue,
    tags,
    brandValue?.id,
    consultationTypeIds
  ])

  const handleAlertClose = useCallback(
    buttonName => {
      closeAlert()
      if (navigateBackAfterAlert) {
        setNavigateBackAfterAlert(false)
        if (buttonName === 'ok') router.back()
      }
    },
    [closeAlert, navigateBackAfterAlert, router]
  )

  const handleSaveClick = useCallback(async () => {
    if (saveLoading) return
    const payload = getRegisterTicketsPayload()
    console.log('[registerTickets] 전송 예정 파라미터:', payload)
    console.log('[registerTickets] JSON:', JSON.stringify(payload, null, 2))
    setSaveLoading(true)
    try {
      await ticketApi.registerTickets(payload)
      setNavigateBackAfterAlert(true)
      showAlert({ message: '신규 티켓이 등록되었습니다.' })
    } catch (err) {
      console.error('티켓 등록 실패', err)
      showAlert({ message: '신규 티켓 등록에 실패했습니다.' })
    } finally {
      setSaveLoading(false)
    }
  }, [getRegisterTicketsPayload, saveLoading, showAlert])

  return (
    <>
      <Grid container direction='column' rowSpacing={6}>
        <Grid size={12}>
          <BaseCard>
            <BaseCardContent>
              <Grid container rowSpacing={4} columnSpacing={4}>
                {/* 지점명 (필수) */}
                <Grid size={12}>
                  <CustomAutocomplete
                    size='small'
                    fullWidth
                    options={brandOptions}
                    value={brandValue}
                    onChange={(_, option) => setBrandValue(option ?? null)}
                    getOptionLabel={option => option?.name ?? ''}
                    isOptionEqualToValue={(opt, val) => (opt?.id ?? null) === (val?.id ?? null)}
                    noOptionsText='검색 결과가 없습니다.'
                    renderInput={params => (
                      <CustomTextField {...params} labelText='지점명' placeholder='지점명을 선택하세요.' required />
                    )}
                  />
                </Grid>

                {/* 전화번호 */}
                <Grid size={12} sx={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
                  <CustomAutocomplete
                    size='small'
                    fullWidth
                    forcePopupIcon
                    disabled={!brandValue?.id}
                    options={filteredPhoneOptions}
                    value={phoneValue}
                    inputValue={phoneInputValue}
                    onInputChange={(_, value) => setPhoneInputValue(value ?? '')}
                    onChange={(_, option) => setPhoneValue(option ?? null)}
                    getOptionLabel={getPhoneOptionLabel}
                    isOptionEqualToValue={(opt, val) => (opt?.phoneNumber ?? opt?.id) === (val?.phoneNumber ?? val?.id)}
                    filterOptions={x => x}
                    renderOption={(props, option) => (
                      <li {...props} key={typeof option === 'object' && option?.id != null ? option.id : props.key}>
                        {getPhoneOptionLabel(option)}
                      </li>
                    )}
                    noOptionsText='검색 결과가 없습니다.'
                    renderInput={params => (
                      <CustomTextField {...params} label='전화번호' placeholder='고객 연락처를 검색하세요.' />
                    )}
                  />
                  <Button
                    variant='outlined'
                    color='secondary'
                    disabled={!brandValue?.id}
                    sx={{ whiteSpace: 'nowrap', px: 5, height: 'fit-content', alignSelf: 'flex-end' }}
                    onClick={() => setCustomerDialogOpen(true)}
                  >
                    신규추가
                  </Button>
                </Grid>

                {/* 담당자 */}
                <Grid size={12}>
                  <AgentSearch
                    brandId={brandValue?.id}
                    statusValue='ENABLE'
                    agentIdValue={agentIds}
                    statusId='agentStatus'
                    id='agentIds'
                    onChange={handleAgentSearchChange}
                    label='담당자'
                    placeholder='담당자를 선택 또는 검색하세요.'
                    disabled={!brandValue?.id}
                    useStatusSelect={false}
                    multiple={false}
                    optionDisplayFormat='nameWithEmail'
                  />
                </Grid>

                {/* 제목 (필수) */}
                <Grid size={12}>
                  <CustomTextField
                    size='small'
                    fullWidth
                    labelText='제목'
                    placeholder='제목을 입력하세요.'
                    required
                    maxLength={80}
                    value={titleValue}
                    onChange={e => setTitleValue(e.target.value ?? '')}
                  />
                </Grid>

                {/* 상담유형 */}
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
                    brandIds={brandValue?.id}
                    label='상담유형'
                    defaultMode='cascade'
                    showModeToggle={false}
                    disabled={!brandValue?.id}
                  />
                </Grid>

                {/* 티켓 상태 (기본값: 활성) */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <SelectTwc
                    listData={TICKET_STATUS_LIST_DATA}
                    value={statusValue}
                    callbackData={payload => setStatusValue(payload?.status ?? 'ACTIVE')}
                  />
                </Grid>

                {/* 우선순위 (기본값: 보통, 상담유형 대분류 선택 시 활성화) */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <SelectTwc
                    listData={PRIORITY_LIST_DATA}
                    value={priorityValue}
                    isDisabled={!brandValue?.id || !consultationTypeValue}
                    callbackData={payload => setPriorityValue(payload?.priority ?? 'LOW')}
                  />
                </Grid>

                {/* 태그 */}
                <Grid size={12}>
                  <TagInput value={tags} onChange={setTags} />
                </Grid>

                {/* 메모 */}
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

                {/* 문의채널 (필수) */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <SelectTwc
                    listData={channelListData}
                    value={channelValue}
                    required
                    callbackData={payload => setChannelValue(payload?.channel ?? '')}
                  />
                </Grid>

                {/* 티켓사건 (필수, 문의채널 선택 시 해당 채널 이벤트 목록, 선택 시 해당 내용이 티켓 사건 필드에 입력됨) */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <SelectTwc
                    listData={ticketEventListData}
                    value={ticketEventValue}
                    required
                    isDisabled={!channelValue}
                    callbackData={handleTicketEventChange}
                  />
                </Grid>

                {/* 티켓 사건 */}
                <Grid size={12}>
                  <TiptapEditorField
                    label='티켓 사건'
                    value={contentValue}
                    onChange={html => setContentValue(html ?? '')}
                  />
                </Grid>

                {/* 하단 버튼: 취소 / 저장 */}
                <Grid size={12} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                  <Button variant='tonal' color='secondary' onClick={() => router.back()}>
                    취소
                  </Button>
                  <Button
                    variant='contained'
                    color='primary'
                    disabled={!isSaveEnabled || saveLoading}
                    onClick={handleSaveClick}
                  >
                    {saveLoading ? '저장 중...' : '저장'}
                  </Button>
                </Grid>
              </Grid>
            </BaseCardContent>
          </BaseCard>
        </Grid>
      </Grid>

      <Dialog open={customerDialogOpen} onClose={handleCloseCustomerDialog} maxWidth='sm' fullWidth>
        <CustomDialogTitle title='고객 등록' />
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <CustomTextField
              size='small'
              fullWidth
              labelText='이름'
              placeholder='이름을 입력하세요.'
              required
              maxLength={50}
              value={dialogName}
              onChange={e => setDialogName((e.target.value ?? '').slice(0, 50))}
            />
            <CustomTextField
              size='small'
              fullWidth
              labelText='연락처'
              placeholder="'-' 없이 번호만 입력하세요."
              required
              maxLength={20}
              numericOnly
              inputProps={{ inputMode: 'numeric' }}
              value={dialogContact}
              onChange={e => setDialogContact(e.target.value ?? '')}
            />
            <CustomTextField
              size='small'
              fullWidth
              labelText='이메일'
              placeholder='이메일을 입력하세요.'
              type='email'
              value={dialogEmail}
              onChange={handleDialogEmail}
              onBlur={handleDialogEmail}
              error={!!dialogEmailError}
              helperText={dialogEmailError}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ pb: 11, justifyContent: 'center' }}>
          <Button
            variant='tonal'
            color='secondary'
            onClick={handleCloseCustomerDialog}
            disabled={customerRegisterLoading}
          >
            취소
          </Button>
          <Button
            variant='contained'
            color='primary'
            disabled={!isCustomerDialogValid || customerRegisterLoading}
            onClick={handleConfirmCustomer}
          >
            {customerRegisterLoading ? '등록 중...' : '확인'}
          </Button>
        </DialogActions>
      </Dialog>

      <AlertTwc message={alertMessage.message} isOpen={alertOpen} callbackAlertEvent={handleAlertClose} />

      {/* 티켓사건 변경 시 기존 사건 내용 덮어쓰기 확인 */}
      <AlertTwc
        title='티켓 사건 내용 변경'
        message={'입력된 사건 내용이 존재합니다.\n기존 내용을 무시하고 덮어쓸까요?'}
        isOpen={confirmOverwriteOpen}
        useCancel
        callbackAlertEvent={handleConfirmOverwrite}
      />
    </>
  )
}
