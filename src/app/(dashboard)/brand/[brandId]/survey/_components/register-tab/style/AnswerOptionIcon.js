'use client'

/* MUI Imports */
import Radio from '@mui/material/Radio'
import Checkbox from '@mui/material/Checkbox'

/**
 * 답변 옵션 아이콘 컴포넌트
 * 객관식 단일 답변일 때는 Radio, 복수 답변일 때는 Checkbox를 표시
 */
const AnswerOptionIcon = ({ filterType, isFocused }) => {
  // 체크된 상태 스타일
  const checkedStyles = {
    padding: '6px',
    pointerEvents: 'none',
    '&.Mui-checked': {
      color: 'var(--mui-palette-primary-main) !important'
    },
    '& svg': {
      fontSize: '24px !important',
      width: '24px !important',
      height: '24px !important',
      minWidth: '24px !important',
      minHeight: '24px !important'
    }
  }

  // 체크되지 않은 상태 스타일 (활성화된 UI와 동일하되 색상만 disabled)
  const uncheckedStyles = {
    padding: '6px',
    pointerEvents: 'none',
    color: 'var(--mui-palette-secondary-main) !important',
    '&.Mui-checked': {
      color: 'var(--mui-palette-secondary-main) !important'
    },
    '& svg': {
      fontSize: '24px !important',
      width: '24px !important',
      height: '24px !important',
      minWidth: '24px !important',
      minHeight: '24px !important'
    }
  }

  // isFocused에 따라 스타일 선택
  const iconStyles = isFocused ? checkedStyles : uncheckedStyles

  if (filterType === 'single') {
    return <Radio checked={true} disabled={!isFocused} sx={iconStyles} />
  }

  if (filterType === 'multiple') {
    return <Checkbox checked={true} disabled={!isFocused} sx={iconStyles} />
  }

  return null
}

export default AnswerOptionIcon
