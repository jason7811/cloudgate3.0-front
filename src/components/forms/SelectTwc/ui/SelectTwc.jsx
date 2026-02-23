'use client'

// ** MUI Imports
import MenuItem from '@mui/material/MenuItem'

// ** Custom Components
import CustomTextField from '@/@core/components/mui/TextField'

// ** Hooks
import { useSelectTwc } from '../hooks/useSelectTwc'

/**
 * SelectTwc - 커스텀 셀렉트 박스 UI 컴포넌트
 *
 * @param {object} listData - 셀렉트 박스 데이터 (id, label, data 배열 포함)
 * @param {string} value - 현재 선택된 값
 * @param {boolean} useAll - "전체" 옵션 사용 여부
 * @param {boolean} isDisabled - 셀렉트 박스 비활성화 여부
 * @param {boolean} isInit - 초기화 여부
 * @param {boolean} required - 필수 여부
 * @param {function} callbackData - 선택된 값 변경 시 호출되는 콜백 함수
 * @param {object} menuProps - MenuProps 설정 (PaperProps 등 포함)
 * @param {object} InputProps - InputProps 설정 (InputAdornment 등 포함)
 * @param {string} width - 셀렉트 박스 너비 (예: '140px')
 */
const SelectTwc = props => {
  const {
    listData,
    value = '',
    useAll,
    isDisabled,
    isInit,
    required,
    callbackData,
    menuProps,
    InputProps,
    width
  } = props

  // ** Hooks
  const { handleChange } = useSelectTwc(listData, value, isInit, required, callbackData)

  // 선택된 값에 해당하는 텍스트 찾기 (value가 문자열/숫자 혼용이어도 라벨 표시되도록 동일 타입으로 비교)
  const getSelectedText = () => {
    if (!value && value !== 0) return ''
    if (useAll && value === 'all') return '전체'
    const selectedItem =
      Array.isArray(listData.data) && listData.data.find(item => item.id === value || String(item.id) === String(value))

    return selectedItem ? selectedItem.name : ''
  }

  return (
    <CustomTextField
      select
      fullWidth={!width}
      sx={width ? { width } : undefined}
      SelectProps={{
        value,
        onChange: handleChange,
        displayEmpty: true,
        renderValue: selected => {
          if (!selected) {
            return <span style={{ color: 'var(--mui-palette-text-disabled)' }}>{listData.placeholder || ''}</span>
          }

          return getSelectedText()
        },
        MenuProps: {
          disableAutoFocusItem: true, // 자동 포커스 비활성화
          PaperProps: {
            style: { maxHeight: 48 * 6 } // 한 번에 최대 6개 항목 표시 (MenuItem 기본 높이 48px)
          },
          ...menuProps // 추가 MenuProps 병합
        }
      }}
      name={listData.id} // 셀렉트 박스 이름
      labelText={listData.label} // 셀렉트 박스 레이블 (labelText로 변경하여 required 표시 지원)
      required={required} // 필수 여부
      disabled={isDisabled} // 비활성화 여부
      InputProps={InputProps} // InputProps 전달 (InputAdornment 등)
    >
      {/* "전체" 옵션 */}
      {useAll && <MenuItem value='all'>전체</MenuItem>}

      {/* 데이터 옵션 */}
      {Array.isArray(listData.data) &&
        listData.data.map((item, index) => (
          <MenuItem key={index} value={item.id}>
            {item.name}
          </MenuItem>
        ))}
    </CustomTextField>
  )
}

export default SelectTwc
