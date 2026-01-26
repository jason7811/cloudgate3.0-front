'use client'

import { useMemo } from 'react'

import MenuItem from '@mui/material/MenuItem'
import Checkbox from '@mui/material/Checkbox'
import ListItemText from '@mui/material/ListItemText'

import CustomTextField from '@/@core/components/mui/TextField'

/**
 * BrandSelectCustom - 브랜드 멀티 셀렉트 컴포넌트 (SelectTwc 기반)
 *
 * @param {object} listData - 데이터 (id, label, placeholder, data[])
 * @param {Array<string>} value - 선택된 id 배열
 * @param {boolean} useAll - "전체" 옵션 사용 여부 (data 전체 선택/해제)
 * @param {boolean} isDisabled - 비활성화 여부
 * @param {function} callbackData - 값 변경 콜백 ({[id]: string[]})
 */
const BrandSelectCustom = props => {
  const { listData, value = [], useAll = false, isDisabled = false, callbackData } = props

  // 선택된 값들을 배열로 변환
  const selectedValues = useMemo(() => {
    return Array.isArray(value) ? value.map(String) : []
  }, [value])

  // 전체 선택 여부 확인
  const isAllSelected = useMemo(() => {
    if (!useAll) return false
    const base = Array.isArray(listData?.data) ? listData.data : []

    if (base.length === 0) return false

    return base.every(opt => selectedValues.includes(String(opt.id)))
  }, [listData, useAll, selectedValues])

  // 선택된 값들을 텍스트로 표시하기 위한 displayText
  const displayText = useMemo(() => {
    const base = Array.isArray(listData?.data) ? listData.data : []
    const filtered = base.filter(opt => selectedValues.includes(String(opt.id)))

    // 전체 선택된 경우 또는 선택된 값이 없는 경우
    if (isAllSelected || (useAll && filtered.length === 0 && base.length > 0)) {
      return '전체'
    }

    if (filtered.length === 0) return ''
    if (filtered.length >= 2) return `${filtered.length}개 지점`
    return filtered[0]?.name || ''
  }, [listData, selectedValues, isAllSelected, useAll])

  // 값 변경 핸들러
  const handleChange = event => {
    const newValue = event.target.value
    const selectedArray = typeof newValue === 'string' ? newValue.split(',') : newValue

    // "전체" 토글 처리
    if (useAll && selectedArray.includes('all')) {
      const base = Array.isArray(listData?.data) ? listData.data : []
      const nextIds = isAllSelected ? [] : base.map(opt => String(opt.id))
      callbackData?.({ [listData.id]: nextIds })

      return
    }

    // "전체" 제외하고 필터링
    const filteredIds = selectedArray.filter(id => id !== 'all')
    callbackData?.({ [listData.id]: filteredIds })
  }

  return (
    <CustomTextField
      select
      fullWidth
      SelectProps={{
        multiple: true,
        value: selectedValues,
        onChange: handleChange,
        renderValue: () => displayText,
        MenuProps: {
          disableAutoFocusItem: true,
          anchorOrigin: {
            vertical: 'bottom',
            horizontal: 'left'
          },
          transformOrigin: {
            vertical: 'top',
            horizontal: 'left'
          },
          PaperProps: {
            sx: {
              width: '296px',
              maxWidth: '296px !important',
              marginTop: 0
            }
          }
        }
      }}
      name={listData?.id}
      labelText={listData?.label}
      disabled={isDisabled}
      placeholder={listData?.placeholder || (Array.isArray(listData?.data) ? '선택' : '')}
      sx={{
        '& .MuiInputBase-root': {
          height: '30px',
          minHeight: '30px',
          padding: '0 12px',
          alignItems: 'center',
          '& .MuiInputBase-input': {
            padding: '0 !important'
          },
          '& .MuiSelect-select': {
            padding: '0 !important',
            height: '30px',
            lineHeight: '30px',
            display: 'flex',
            alignItems: 'center'
          },
          '& input': {
            padding: '0 !important',
            height: 'auto',
            lineHeight: '1.2',
            marginTop: '-2px'
          },
          '& input::placeholder': {
            lineHeight: '1.2',
            opacity: 1,
            marginTop: '-2px'
          }
        },
        '& .MuiInputLabel-root': {
          transform: 'translate(14px, 8px) scale(1)',
          '&.MuiInputLabel-shrink': {
            transform: 'translate(14px, -9px) scale(0.75)'
          }
        }
      }}
    >
      {/* "전체" 옵션 */}
      {useAll && (
        <MenuItem value='all'>
          <Checkbox checked={isAllSelected} size='medium' sx={{ padding: 0, marginRight: 2, marginLeft: -2 }} />
          <ListItemText primary='전체' />
        </MenuItem>
      )}

      {/* 데이터 옵션 */}
      {Array.isArray(listData?.data) &&
        listData.data.map((item, index) => {
          const isSelected = selectedValues.includes(String(item.id))

          return (
            <MenuItem key={index} value={String(item.id)}>
              <Checkbox checked={isSelected} size='medium' sx={{ padding: 0, marginRight: 2, marginLeft: -2 }} />
              <ListItemText primary={item.name} />
            </MenuItem>
          )
        })}
    </CustomTextField>
  )
}

export default BrandSelectCustom
