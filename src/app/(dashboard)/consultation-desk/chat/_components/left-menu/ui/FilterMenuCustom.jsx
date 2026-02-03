'use client'

import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Checkbox from '@mui/material/Checkbox'
import ListItemText from '@mui/material/ListItemText'

import { useMultiSelect, createMultiSelectHandler } from '../shared/useMultiSelect'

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

  const base = Array.isArray(listData?.data) ? listData.data : []
  const { selectedValues, isAllSelected } = useMultiSelect(base, value, useAll)

  // 값 변경 핸들러
  const handleChange = createMultiSelectHandler(base, selectedValues, useAll, isAllSelected, listData.id, callbackData)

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
      {base.map((item, index) => {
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
