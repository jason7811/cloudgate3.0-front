'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import CustomAutocomplete from '@/@core/components/mui/Autocomplete'
import CustomTextField from '@/@core/components/mui/TextField'
import { SelectTwc } from '@/components/forms/SelectTwc'
import searchFilterApi from '@/api/searchFilterApi'

const AGENT_STATUS_OPTIONS = [
  { id: '', name: '전체' },
  { id: 'ENABLE', name: '활성 멤버' },
  { id: 'DISABLE', name: '비활성 멤버' }
]

/**
 * API 응답 항목 예시: { id, name, loginId, approvalStatus: { code, desc }, workingStatus, callWorkingStatus, ticketAgentId, email, ... }
 * - id: 상담사 ID (고유, key/선택값으로 사용)
 * - name: 표시명, 없으면 loginId 사용
 */
const normalizeAgentOption = agent => {
  if (!agent || typeof agent !== 'object') return null
  const id = agent.id ?? agent.agentId ?? agent.agent_id
  if (id == null) return null
  return {
    id,
    name: agent.name ?? agent.agentName ?? agent.agent_name ?? agent.loginId ?? '-'
  }
}

// value(콤마 구분 id 문자열) → 선택 옵션 배열로 파싱 (태그검색과 동일)
const parseValueToSelected = (value, options) => {
  if (Array.isArray(value) && value.length > 0 && value.every(item => item && typeof item === 'object' && 'id' in item)) {
    return value
  }
  if (typeof value === 'string' && value.trim()) {
    const ids = value.split(',').map(s => s.trim()).filter(Boolean)
    return ids.map(id => options.find(o => String(o?.id) === String(id)) || { id, name: id })
  }
  return []
}

const EMPTY_SELECTED = []

/**
 * AgentSearch - 담당자 검색 (라벨 + [셀렉트(옵션) | 자동완성])
 * - 멀티 선택, 리스트 앞 체크박스, 칩 표시는 태그검색(TagSearch)과 동일
 * - value: 콤마 구분 상담사 id 문자열(예: '193,803'), onChange: (idsString) => void
 */
const AgentSearch = ({
  brandId,
  statusValue,
  agentIdValue,
  statusId,
  id: agentIdKey,
  onChange,
  label = '담당자',
  placeholder = '상담사를 선택 또는 검색하세요.',
  disabled = false,
  useStatusSelect = true
}) => {
  const [agentList, setAgentList] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedItems, setSelectedItems] = useState([])

  // useStatusSelect=false면 셀렉트 미표시, API는 기본값 statuses=ENABLE,DISABLE 로 호출
  const statusesParam = useMemo(() => {
    if (!useStatusSelect) return 'ENABLE,DISABLE'
    if (statusValue === 'ENABLE') return 'ENABLE'
    if (statusValue === 'DISABLE') return 'DISABLE'
    return 'ENABLE,DISABLE'
  }, [useStatusSelect, statusValue])

  useEffect(() => {
    if (!brandId) {
      setAgentList([])
      return
    }
    const controller = new AbortController()
    setLoading(true)
    searchFilterApi
      .search()
      .getAgents({
        brandId,
        sendData: { sortType: 'STATUS_NAME', statuses: statusesParam }
      })
      .then(res => {
        if (controller.signal.aborted) return
        // 응답 형태: 배열 직접 | { data: [...] } | { data: { content: [...] } }
        const raw = res?.data?.content ?? res?.data?.data ?? (Array.isArray(res?.data) ? res.data : [])
        const list = Array.isArray(raw) ? raw.map(normalizeAgentOption).filter(Boolean) : []
        setAgentList(list)
      })
      .catch(() => {
        if (!controller.signal.aborted) setAgentList([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [brandId, statusesParam])

  const selectedValues = useMemo(() => {
    const allOptions = [...selectedItems]
    agentList.forEach(opt => {
      if (!allOptions.some(item => String(item?.id) === String(opt?.id))) allOptions.push(opt)
    })
    const parsed = parseValueToSelected(agentIdValue, allOptions)
    return parsed.length === 0 ? EMPTY_SELECTED : parsed
  }, [agentIdValue, agentList, selectedItems])

  useEffect(() => {
    if (!agentIdValue || agentIdValue === '') setSelectedItems([])
  }, [agentIdValue])

  const handleStatusChange = useCallback(
    data => {
      onChange?.({ ...data, [agentIdKey]: '' })
    },
    [onChange, agentIdKey]
  )

  const handleAgentChange = useCallback(
    (_, v) => {
      setSelectedItems(v)
      const idsString = v.map(item => item?.id).filter(id => id != null).join(',')
      onChange?.({ [agentIdKey]: idsString })
    },
    [onChange, agentIdKey]
  )

  const getOptionLabel = opt => (opt?.name ?? '')

  const isDisabled = disabled || !brandId

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%' }}>
      <Typography component='label' variant='body2' sx={{ color: 'var(--mui-palette-text-primary)', fontWeight: 500 }}>
        {label}
      </Typography>
      {/* useStatusSelect: false면 자동완성만, true면 셀렉트 + 자동완성. flex-end로 두 입력 하단 정렬 */}
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, width: '100%' }}>
        {useStatusSelect && (
          <Box sx={{ minWidth: 120, flexShrink: 0 }}>
            <SelectTwc
              listData={{
                id: statusId,
                label: '',
                placeholder: '전체',
                data: AGENT_STATUS_OPTIONS
              }}
              value={statusValue ?? ''}
              isDisabled={isDisabled}
              callbackData={handleStatusChange}
            />
          </Box>
        )}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <CustomAutocomplete
            multiple
            options={agentList}
            value={selectedValues}
            onChange={handleAgentChange}
            getOptionLabel={getOptionLabel}
            isOptionEqualToValue={(opt, val) => String(opt?.id) === String(val?.id)}
            disableCloseOnSelect
            filterOptions={opts => opts}
            loading={loading}
            disabled={isDisabled}
            placeholder={placeholder}
            renderTags={(tagValue, getTagProps) => {
              if (tagValue.length === 0) return null
              const [first, ...rest] = tagValue
              const { key, ...chipProps } = getTagProps({ index: 0 })
              return (
                <Box
                  component='span'
                  sx={{
                    display: 'inline-flex',
                    gap: 0.5,
                    alignItems: 'center',
                    maxWidth: 'calc(100% - 80px)',
                    minWidth: 0
                  }}
                >
                  <Chip
                    key={key}
                    label={getOptionLabel(first)}
                    size='small'
                    {...chipProps}
                    sx={{
                      fontWeight: 500,
                      maxWidth: rest.length > 0 ? '180px' : '100%',
                      minWidth: 0,
                      flexShrink: 1,
                      '& .MuiChip-label': {
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }
                    }}
                  />
                  {rest.length > 0 && (
                    <Box
                      component='span'
                      sx={{
                        px: 0.75,
                        py: 0.25,
                        typography: 'body2',
                        fontWeight: 500,
                        color: 'text.secondary',
                        flexShrink: 0,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      +{rest.length}
                    </Box>
                  )}
                </Box>
              )
            }}
            renderOption={(props, option, { selected }) => {
              const { key, ...restProps } = props
              return (
                <li
                  key={option.id ?? key}
                  {...restProps}
                  style={{
                    ...restProps.style,
                    backgroundColor: selected ? 'rgba(234, 57, 67, 0.08)' : undefined
                  }}
                >
                  <Checkbox
                    checked={selected}
                    sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }}
                    size='small'
                  />
                  <Box
                    component='span'
                    sx={{
                      ml: 0.5,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      flex: 1
                    }}
                  >
                    {getOptionLabel(option)}
                  </Box>
                </li>
              )
            }}
            renderInput={params => (
              <CustomTextField
                {...params}
                label={undefined}
                placeholder={placeholder}
                fullWidth
              />
            )}
          />
        </Box>
      </Box>
    </Box>
  )
}

export { AgentSearch }
export default AgentSearch
