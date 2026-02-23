'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { useSelector } from 'react-redux'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid2'
import { BaseCard, BaseCardContent } from '@/@brand/components'
import CustomAutocomplete from '@/@core/components/mui/Autocomplete'
import CustomTextField from '@/@core/components/mui/TextField'
import { TiptapEditorField } from '@/components/inputs/TextEditor'
import { AgentSearch } from '@/components/forms/AgentSearch'
import { ConsultationType } from '@/components/forms/ConsultationType'
import { SelectTwc } from '@/components/forms/SelectTwc'
import { TagInput } from '@/components/inputs/TagInput'
import ticketApi from '@/api/ticketApi'

/**
 * 전화번호 드롭다운에 표시·선택 가능한 최대 옵션 개수.
 * 필터(검색)는 API에서 받은 전체 건수에 대해 이루어지나, 목록에 보이고 선택 가능한 건 이 개수만큼만 표시됨.
 * 38k+ 건인 경우 이 값을 너무 크게 하면 드롭다운 렌더링이 느려질 수 있음. 전체 검색이 필요하면 서버 검색 API 도입 권장.
 */
const PHONE_OPTIONS_DISPLAY_LIMIT = 500

/** 문의채널 SelectTwc용 listData: 메모, 톡, 챗봇, 메시지 */
const CHANNEL_LIST_DATA = {
  id: 'channel',
  label: '문의채널',
  placeholder: '문의채널을 선택하세요.',
  data: [
    { id: 'MEMO', name: '메모' },
    { id: 'TALK', name: '톡' },
    { id: 'CHAT_BOT', name: '챗봇' },
    { id: 'MESSAGE', name: '메시지' }
  ]
}

/** 티켓 상태 SelectTwc용 listData: 활성, 보류, 비활성, 해결 */
const TICKET_STATUS_LIST_DATA = {
  id: 'status',
  label: '티켓 상태',
  placeholder: '티켓 상태를 선택하세요.',
  data: [
    { id: '활성', name: '활성' },
    { id: '보류', name: '보류' },
    { id: '비활성', name: '비활성' },
    { id: '해결', name: '해결' }
  ]
}

/** 우선순위 SelectTwc용 listData: 낮음, 보통, 높음, 긴급 */
const PRIORITY_LIST_DATA = {
  id: 'priority',
  label: '우선순위',
  placeholder: '우선순위를 선택하세요.',
  data: [
    { id: '낮음', name: '낮음' },
    { id: '보통', name: '보통' },
    { id: '높음', name: '높음' },
    { id: '긴급', name: '긴급' }
  ]
}

/**
 * 티켓 등록 페이지 (addRow 버튼 이동 대상)
 */
export default function TicketRegisterPage() {
  const brandInfos = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? [])
  const brandOptions = useMemo(() => brandInfos.map(b => ({ id: b.id, name: b.name })), [brandInfos])

  const [brandValue, setBrandValue] = useState(null)
  const [channelValue, setChannelValue] = useState('')
  const [statusValue, setStatusValue] = useState('활성')
  const [priorityValue, setPriorityValue] = useState('보통')
  const [titleValue, setTitleValue] = useState('')
  const [memoValue, setMemoValue] = useState('')
  const [phoneValue, setPhoneValue] = useState(null)
  const [phoneOptions, setPhoneOptions] = useState([])
  const [phoneInputValue, setPhoneInputValue] = useState('')
  const [agentIds, setAgentIds] = useState('')
  const [consultationTypeValue, setConsultationTypeValue] = useState('')
  const [tags, setTags] = useState([])
  const [channelEvents, setChannelEvents] = useState([])
  const [ticketEventValue, setTicketEventValue] = useState('')
  const [contentValue, setContentValue] = useState('')

  // 문의채널 선택 시 해당 채널 티켓 이벤트 목록 API 호출 (channelName = CHANNEL_LIST_DATA.id)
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

  const getPhoneOptionLabel = option => option?.phoneNumber ?? option?.name ?? option?.label ?? ''

  const handleAgentSearchChange = useCallback(payload => {
    if (payload?.agentIds !== undefined) setAgentIds(payload.agentIds ?? '')
  }, [])

  // 전화번호 옵션: 입력값으로 필터 + 최대 N개만 표시해 드롭다운 렌더링 부하 감소
  const filteredPhoneOptions = useMemo(() => {
    const label = opt => opt?.phoneNumber ?? ''
    const keyword = (phoneInputValue ?? '').trim().toLowerCase()
    if (!keyword) return phoneOptions.slice(0, PHONE_OPTIONS_DISPLAY_LIMIT)
    const filtered = phoneOptions.filter(opt => label(opt).toLowerCase().includes(keyword))
    return filtered.slice(0, PHONE_OPTIONS_DISPLAY_LIMIT)
  }, [phoneOptions, phoneInputValue])

  return (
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
                  disabled={!brandValue?.id}
                  maxLength={80}
                  value={titleValue}
                  onChange={e => setTitleValue(e.target.value ?? '')}
                />
              </Grid>

              {/* 티켓 상태 (기본값: 활성) */}
              <Grid size={{ xs: 12, md: 6 }}>
                <SelectTwc
                  listData={TICKET_STATUS_LIST_DATA}
                  value={statusValue}
                  isDisabled={!brandValue?.id}
                  callbackData={payload => setStatusValue(payload?.status ?? '활성')}
                />
              </Grid>

              {/* 우선순위 (기본값: 보통) */}
              <Grid size={{ xs: 12, md: 6 }}>
                <SelectTwc
                  listData={PRIORITY_LIST_DATA}
                  value={priorityValue}
                  isDisabled={!brandValue?.id}
                  callbackData={payload => setPriorityValue(payload?.priority ?? '보통')}
                />
              </Grid>

              {/* 상담유형 */}
              <Grid size={12}>
                <ConsultationType
                  value={consultationTypeValue}
                  onChange={setConsultationTypeValue}
                  brandIds={brandValue?.id}
                  label='상담유형'
                  defaultMode='cascade'
                  showModeToggle={false}
                  disabled={!brandValue?.id}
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
                  disabled={!brandValue?.id}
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
                  listData={CHANNEL_LIST_DATA}
                  value={channelValue}
                  required
                  isDisabled={!brandValue?.id}
                  callbackData={payload => setChannelValue(payload?.channel ?? '')}
                />
              </Grid>

              {/* 티켓사건 (필수, 문의채널 선택 시 해당 채널 이벤트 목록) */}
              <Grid size={{ xs: 12, md: 6 }}>
                <SelectTwc
                  listData={ticketEventListData}
                  value={ticketEventValue}
                  required
                  isDisabled={!brandValue?.id || !channelValue}
                  callbackData={payload => setTicketEventValue(payload?.ticketEvent ?? '')}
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
            </Grid>
          </BaseCardContent>
        </BaseCard>
      </Grid>
    </Grid>
  )
}
