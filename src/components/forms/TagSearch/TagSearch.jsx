'use client'

import { useState, useRef, useCallback, useEffect, useMemo } from 'react'
import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import CustomTextField from '@/@core/components/mui/TextField'
import CustomAutocomplete from '@/@core/components/mui/Autocomplete'
import workplaceApi from '@/api/workplaceApi'

/**
 * TagSearch - 태그 검색 Multi Autocomplete
 * API: workplaceApi.ticketDashboard().getTags (GET /gateway/v3/tickets/brands/{brandId}/tags?keyword=...)
 * value: 콤마 구분 id 문자열(예: '1,2,3') 또는 [{ id, text }, ...], onChange: (idsString) => void (콤마 구분 id 문자열)
 */
const parseValueToSelected = (value, options) => {
  if (Array.isArray(value) && value.length > 0 && value.every(item => item && typeof item === 'object' && 'id' in item)) {
    return value
  }
  if (typeof value === 'string' && value.trim()) {
    const ids = value.split(',').map(s => s.trim()).filter(Boolean)
    return ids.map(id => options.find(o => String(o?.id) === String(id)) || { id, text: id })
  }
  return []
}

const EMPTY_SELECTED = []

const TagSearch = ({
  value = '',
  onChange,
  brandIds,
  label = '태그 검색',
  placeholder = '태그를 입력하세요',
  debounceMs = 500,
  fullWidth = true,
  disabled = false
}) => {
  const [inputValue, setInputValue] = useState('')
  const [options, setOptions] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedItems, setSelectedItems] = useState([])
  const timerRef = useRef(null)
  
  const selectedValues = useMemo(() => {
    // selectedItems와 options를 합치되, 중복 제거 (id 기준)
    const allOptions = [...selectedItems]
    options.forEach(opt => {
      if (!allOptions.some(item => item?.id === opt?.id)) {
        allOptions.push(opt)
      }
    })
    const parsed = parseValueToSelected(value, allOptions)
    return parsed.length === 0 ? EMPTY_SELECTED : parsed
  }, [value, options, selectedItems])

  const fetchTags = useCallback(
    async keyword => {
      if (!brandIds) {
        setOptions([])
        return
      }
      if (!keyword?.trim()) {
        return
      }
      setLoading(true)
      try {
        const res = await workplaceApi.ticketDashboard().getTags({
          brandId: brandIds,
          sendData: { keyword: keyword.trim() }
        })
        const list = Array.isArray(res?.data?.data) ? res.data.data : []
        setOptions(list)
      } catch {
        setOptions([])
      } finally {
        setLoading(false)
      }
    },
    [brandIds]
  )

  const handleInputChange = (_, v) => {
    setInputValue(v)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => fetchTags(v), debounceMs)
  }

  useEffect(() => () => clearTimeout(timerRef.current), [])

  // value prop이 비어있을 때 selectedItems 초기화
  useEffect(() => {
    if (!value || value === '') {
      setSelectedItems([])
    }
  }, [value])

  const getOptionLabel = opt => (typeof opt === 'string' ? opt : opt?.text ?? opt?.name ?? opt?.label ?? '')

  const maxSelected = 5

  return (
    <CustomAutocomplete
      multiple
      disabled={disabled}
      options={options}
      loading={loading}
      value={selectedValues}
      onChange={(_, v) => {
        const arr = v.slice(0, maxSelected)
        setSelectedItems(arr)
        const idsString = arr.map(item => item?.id).filter(id => id != null).join(',')
        onChange?.(idsString)
        
        // 선택된 항목이 모두 제거되면 검색 결과 및 입력값 초기화
        if (arr.length === 0) {
          setOptions([])
          setInputValue('')
        }
      }}
      disableCloseOnSelect
      filterOptions={opts => opts}
      getOptionDisabled={opt =>
        selectedValues.length >= maxSelected && !selectedValues.some(s => s?.id === opt?.id)
      }
      inputValue={inputValue}
      onInputChange={handleInputChange}
      getOptionLabel={getOptionLabel}
      isOptionEqualToValue={(opt, val) => opt?.id === val?.id}
      renderTags={(tagValue, getTagProps) => {
        if (tagValue.length === 0) return null
        const [first, ...rest] = tagValue
        const { key, ...chipProps } = getTagProps({ index: 0 })
        return (
          <Box 
            component="span" 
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
              size="small"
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
                component="span" 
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
            key={key}
            {...restProps}
            style={{
              ...restProps.style,
              backgroundColor: selected ? 'rgba(234, 57, 67, 0.08)' : undefined
            }}
          >
          <Checkbox
            checked={selected}
            sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }}
            size="small"
          />
          <Box 
            component="span" 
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
          label={label}
          placeholder={placeholder}
          fullWidth={fullWidth}
          disabled={disabled}
        />
      )}
    />
  )
}

export default TagSearch
