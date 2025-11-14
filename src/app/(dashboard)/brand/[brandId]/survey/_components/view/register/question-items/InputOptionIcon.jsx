'use client'

/**
 * 답변 옵션 아이콘 컴포넌트
 * 객관식 단일 답변일 때는 Radio, 복수 답변일 때는 Checkbox를 표시
 */
import Radio from '@mui/material/Radio'
import Checkbox from '@mui/material/Checkbox'

const AnswerOptionIcon = ({ filterType, isFocused }) => {
  // 아이콘 공통 스타일
  const iconStyles = {
    padding: '6px',
    pointerEvents: 'none',
    '&.Mui-checked': {
      color: 'var(--mui-palette-primary-main) !important'
    },
    '& svg': {
      fontSize: '1.5rem !important',
      width: '24px !important',
      height: '24px !important',
      minWidth: '24px !important',
      minHeight: '24px !important'
    }
  }

  if (filterType === 'single') {
    return <Radio checked={isFocused} sx={iconStyles} />
  }

  if (filterType === 'multiple') {
    return <Checkbox checked={isFocused} sx={iconStyles} />
  }

  return null
}

export default AnswerOptionIcon
