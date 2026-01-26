'use client'

import { useMemo } from 'react'

import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Checkbox from '@mui/material/Checkbox'
import ListItemText from '@mui/material/ListItemText'

/**
 * FilterMenuCustom - 필터 메뉴 컴포넌트 (BrandSelectCustom 스타일)
 *
 * @param {object} listData - 데이터 (id, data[])
 * @param {Array<string>} value - 선택된 id 배열
 * @param {boolean} useAll - "전체" 옵션 사용 여부 (data 전체 선택/해제)
 * @param {object} anchorEl - 메뉴 앵커 엘리먼트
 * @param {boolean} open - 메뉴 열림 여부
 * @param {function} onClose - 메뉴 닫기 콜백
 * @param {function} callbackData - 값 변경 콜백 ({[id]: string[]})
 */
const FilterMenuCustom = props => {
  const { listData, value = [], useAll = false, anchorEl, open, onClose, callbackData } = props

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

  // 값 변경 핸들러
  const handleChange = optionId => {
    // "전체" 토글 처리
    if (useAll && optionId === 'all') {
      const base = Array.isArray(listData?.data) ? listData.data : []
      const nextIds = isAllSelected ? [] : base.map(opt => String(opt.id))
      callbackData?.({ [listData.id]: nextIds })

      return
    }

    // 개별 옵션 토글
    const base = Array.isArray(listData?.data) ? listData.data : []
    let newSelectedValues = [...selectedValues]

    if (newSelectedValues.includes(String(optionId))) {
      // 선택 해제
      newSelectedValues = newSelectedValues.filter(id => id !== String(optionId))
    } else {
      // 선택 추가
      newSelectedValues.push(String(optionId))
    }

    // "전체" 옵션 제거 (개별 선택 시)
    const filteredIds = newSelectedValues.filter(id => id !== 'all')
    callbackData?.({ [listData.id]: filteredIds })
  }

  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'right'
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'right'
      }}
      PaperProps={{
        sx: {
          width: '117px',
          maxWidth: '117px !important',
          marginTop: '4px'
        }
      }}
    >
      {/* "전체" 옵션 */}
      {useAll && (
        <MenuItem
          onClick={e => {
            e.stopPropagation()
            handleChange('all')
          }}
        >
          <Checkbox checked={isAllSelected} size='medium' sx={{ padding: 0, marginRight: -0.5, marginLeft: -2 }} />
          <ListItemText primary='전체' />
        </MenuItem>
      )}

      {/* 데이터 옵션 */}
      {Array.isArray(listData?.data) &&
        listData.data.map((item, index) => {
          const isSelected = selectedValues.includes(String(item.id))

          return (
            <MenuItem
              key={index}
              onClick={e => {
                e.stopPropagation()
                handleChange(item.id)
              }}
            >
              <Checkbox checked={isSelected} size='medium' sx={{ padding: 0, marginRight: -0.5, marginLeft: -2 }} />
              <ListItemText primary={item.name} />
            </MenuItem>
          )
        })}
    </Menu>
  )
}

export default FilterMenuCustom
