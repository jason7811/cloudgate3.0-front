'use client'

import { useCallback, useMemo, useState } from 'react'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

import CustomTextField from '@/@core/components/mui/TextField'
import CustomAutocomplete from '@/@core/components/mui/Autocomplete'
import { SelectTwc } from '@/components/forms/SelectTwc'

/**
 * AutoCompleteSwitch
 *
 * - 기본 모드: Autocomplete 1개
 * - 스위치 버튼 클릭: SelectTwc 3개(대/중/소) 가로 배치
 *
 * listData 예시:
 * {
 *   id: 'consultationType',
 *   type: 'autocompleteSwitch',
 *   label: '상담유형',
 *   placeholder: '상담 유형 전체 검색하세요.',
 *   data: [{id,name}, ...],               // autocomplete 옵션
 *   useAll: true,
 *   selects: [                            // 스위치 모드에서 표시할 3개 select 정의
 *     { id:'consultationTypeL', label:'대분류', placeholder:'대분류', data:[...] , useAll:true },
 *     { id:'consultationTypeM', label:'중분류', placeholder:'중분류', data:[...] , useAll:true },
 *     { id:'consultationTypeS', label:'소분류', placeholder:'소분류', data:[...] , useAll:true }
 *   ]
 * }
 */
const AutoCompleteSwitch = props => {
  const { listData, value, searchData, useAll = false, isDisabled = false, callbackData } = props
  const [mode, setMode] = useState('autocomplete') // 'autocomplete' | 'selects'

  const filterOptions = useCallback((options, { inputValue }) => {
    if (!inputValue) return options
    const searchLower = inputValue.toLowerCase()

    return options.filter(option => option.name?.toLowerCase().includes(searchLower))
  }, [])

  const allOption = useMemo(() => {
    const name = listData?.allLabel || listData?.placeholder || '전체'

    return { id: 'all', name }
  }, [listData])

  const autocompleteOptions = useMemo(() => {
    const base = Array.isArray(listData?.data) ? listData.data : []

    return useAll ? [allOption, ...base] : base
  }, [allOption, listData, useAll])

  const autocompleteValue = useMemo(() => {
    if (!value) return null
    if (useAll && value === 'all') return allOption

    return autocompleteOptions.find(opt => String(opt.id) === String(value)) || null
  }, [allOption, autocompleteOptions, useAll, value])

  const handleAutocompleteChange = useCallback(
    (event, newValue) => {
      const next = newValue ? newValue.id : ''

      callbackData?.({ [listData.id]: next })
    },
    [callbackData, listData?.id]
  )

  const handleToggle = useCallback(() => {
    setMode(prev => {
      const next = prev === 'autocomplete' ? 'selects' : 'autocomplete'

      // 모드 전환 시 값 초기화(원치 않으면 호출부에서 defaultValue로 세팅)
      if (next === 'selects') {
        callbackData?.({ [listData.id]: '' })
      } else {
        const selects = Array.isArray(listData?.selects) ? listData.selects : []

        if (selects.length) {
          const reset = {}

          selects.forEach(s => {
            reset[s.id] = ''
          })
          callbackData?.(reset)
        }
      }

      return next
    })
  }, [callbackData, listData])

  const selects = Array.isArray(listData?.selects) ? listData.selects : []

  return (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
      <Box sx={{ flex: 1, display: 'flex', gap: 2, alignItems: 'flex-end' }}>
        {mode === 'autocomplete' && (
          <Box sx={{ width: '100%' }}>
            <CustomAutocomplete
              options={autocompleteOptions}
              getOptionLabel={option => option.name || ''}
              value={autocompleteValue}
              onChange={handleAutocompleteChange}
              renderInput={params => (
                <CustomTextField {...params} label={listData?.label} placeholder={listData?.placeholder} fullWidth />
              )}
              filterOptions={filterOptions}
              isOptionEqualToValue={(option, v) => String(option?.id) === String(v?.id)}
              disableClearable={listData?.disableClearable !== false}
              clearOnBlur={listData?.clearOnBlur !== false}
              disabled={isDisabled}
            />
          </Box>
        )}

        {mode === 'selects' && (
          <>
            {selects.map((s, idx) => (
              <Box key={s.id || idx} sx={{ flex: 1, minWidth: 0 }}>
                <SelectTwc
                  listData={s}
                  value={(searchData && searchData[s.id]) || ''}
                  useAll={s.useAll === true}
                  isDisabled={isDisabled}
                  callbackData={callbackData}
                />
              </Box>
            ))}
          </>
        )}
      </Box>

      <Button
        color='secondary'
        variant='outlined'
        size='small'
        onClick={handleToggle}
        sx={{ minWidth: '40px', width: '38px', height: '38px', p: 0, borderRadius: '6px' }}
        disabled={isDisabled}
      >
        <i
          className='tabler-arrows-left-right'
          style={{ fontSize: '16px', color: 'var(--mui-palette-secondary-main)' }}
        />
      </Button>
    </Box>
  )
}

export default AutoCompleteSwitch
