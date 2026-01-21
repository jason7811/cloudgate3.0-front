'use client'

import { useMemo, useCallback } from 'react'
import Chip from '@mui/material/Chip'
import Checkbox from '@mui/material/Checkbox'

import CustomTextField from '@/@core/components/mui/TextField'
import CustomAutocomplete from '@/@core/components/mui/Autocomplete'

/**
 * MultiSelectTwc - 커스텀 멀티 셀렉트(Autocomplete multiple) 컴포넌트
 *
 * @param {object} listData - 데이터 (id, label, placeholder, data[])
 * @param {Array<string>} value - 선택된 id 배열
 * @param {boolean} useAll - "전체" 옵션 사용 여부 (data 전체 선택/해제)
 * @param {boolean} isDisabled - 비활성화 여부
 * @param {function} callbackData - 값 변경 콜백 ({[id]: string[]})
 */
const MultiSelectTwc = props => {
  const { listData, value = [], useAll = false, isDisabled = false, callbackData, limitTags = 1 } = props

  const options = useMemo(() => {
    const base = Array.isArray(listData?.data) ? listData.data : []
    if (!useAll) return base
    return [{ id: 'all', name: '전체' }, ...base]
  }, [listData, useAll])

  const selectedOptions = useMemo(() => {
    const ids = Array.isArray(value) ? value.map(String) : []
    const base = Array.isArray(listData?.data) ? listData.data : []
    return base.filter(opt => ids.includes(String(opt.id)))
  }, [listData, value])

  const isAllSelected = useMemo(() => {
    if (!useAll) return false
    const base = Array.isArray(listData?.data) ? listData.data : []
    if (base.length === 0) return false
    const ids = new Set((Array.isArray(value) ? value : []).map(String))
    return base.every(opt => ids.has(String(opt.id)))
  }, [listData, useAll, value])

  const handleChange = useCallback(
    (event, newValue) => {
      const picked = Array.isArray(newValue) ? newValue : []

      // "전체" 토글
      if (useAll && picked.some(v => v?.id === 'all')) {
        const base = Array.isArray(listData?.data) ? listData.data : []
        const nextIds = isAllSelected ? [] : base.map(opt => String(opt.id))
        callbackData?.({ [listData.id]: nextIds })
        return
      }

      const nextIds = picked
        .filter(v => v && v.id !== 'all')
        .map(v => String(v.id))

      callbackData?.({ [listData.id]: nextIds })
    },
    [callbackData, isAllSelected, listData, useAll]
  )

  const getOptionLabel = option => option?.name || option?.title || ''

  // value에는 항상 실제 선택된 옵션만 전달 (전체 옵션 제외)
  const autocompleteValue = useMemo(() => {
    return selectedOptions
  }, [selectedOptions])

  return (
    <CustomAutocomplete
      multiple
      disableCloseOnSelect
      limitTags={limitTags}
      options={options}
      disabled={isDisabled}
      value={autocompleteValue}
      onChange={handleChange}
      getOptionLabel={getOptionLabel}
      isOptionEqualToValue={(option, value) => String(option?.id) === String(value?.id)}
      renderOption={(liProps, option, { selected }) => {
        const optionId = String(option?.id)
        const isAllOption = useAll && optionId === 'all'
        const checked = isAllOption ? isAllSelected : selected
        
        // key를 분리하여 직접 전달
        const { key, ...otherLiProps } = liProps

        return (
          <li key={key} {...otherLiProps}>
            <Checkbox size='medium' checked={checked} sx={{ padding: 0, marginRight: 2, marginLeft: -2 }} />
            {getOptionLabel(option)}
          </li>
        )
      }}
      renderInput={params => (
        <CustomTextField
          {...params}
          label={listData?.label}
          placeholder={listData?.placeholder || (Array.isArray(listData?.data) ? '선택' : '')}
        />
      )}
      renderTags={(tagValue, getTagProps) => {
        // "전체" 옵션 필터링 및 중복 제거
        const filtered = tagValue
          .filter((v, idx, arr) => {
            // "전체" 옵션 제외
            if (v?.id === 'all') return false
            // 중복 제거 (같은 id가 여러 번 나타나는 경우)
            const firstIndex = arr.findIndex(item => String(item?.id) === String(v?.id))
            return idx === firstIndex
          })
          .map((option, filteredIndex) => {
            // 원본 배열에서의 실제 index 찾기
            const originalIndex = tagValue.findIndex(v => String(v?.id) === String(option?.id))
            const { key, ...tagProps } = getTagProps({ index: originalIndex })
            return (
              <Chip
                {...tagProps}
                key={option?.id ? `chip-${String(option.id)}` : `chip-${filteredIndex}`}
                label={getOptionLabel(option)}
                size='small'
              />
            )
          })
        return filtered
      }}
    />
  )
}

export default MultiSelectTwc

