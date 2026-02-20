'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { useSelector } from 'react-redux'

import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid2'
import { BaseCard, BaseCardContent } from '@/@brand/components'
import CustomAutocomplete from '@/@core/components/mui/Autocomplete'
import CustomTextField from '@/@core/components/mui/TextField'
import { AgentSearch } from '@/components/forms/AgentSearch'
import ticketApi from '@/api/ticketApi'

/**
 * 전화번호 드롭다운에 표시·선택 가능한 최대 옵션 개수.
 * 필터(검색)는 API에서 받은 전체 건수에 대해 이루어지나, 목록에 보이고 선택 가능한 건 이 개수만큼만 표시됨.
 * 38k+ 건인 경우 이 값을 너무 크게 하면 드롭다운 렌더링이 느려질 수 있음. 전체 검색이 필요하면 서버 검색 API 도입 권장.
 */
const PHONE_OPTIONS_DISPLAY_LIMIT = 500

/**
 * 티켓 등록 페이지 (addRow 버튼 이동 대상)
 */
export default function TicketRegisterPage() {
  const brandInfos = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? [])
  const brandOptions = useMemo(() => brandInfos.map(b => ({ id: b.id, name: b.name })), [brandInfos])

  const [brandValue, setBrandValue] = useState(null)
  const [titleValue, setTitleValue] = useState('')
  const [phoneValue, setPhoneValue] = useState(null)
  const [phoneOptions, setPhoneOptions] = useState([])
  const [phoneInputValue, setPhoneInputValue] = useState('')
  const [agentIds, setAgentIds] = useState('')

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
            <Grid container direction='column' rowSpacing={4}>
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
            </Grid>
          </BaseCardContent>
        </BaseCard>
      </Grid>
    </Grid>
  )
}
