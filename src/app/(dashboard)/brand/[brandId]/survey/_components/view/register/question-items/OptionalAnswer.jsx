'use client'

/**
 * 객관식 답변 컴포넌트
 * 객관식 단일/복수 답변 항목을 입력하고 관리하는 컴포넌트
 */
import { useState } from 'react'

import Box from '@mui/material/Box'
import InputAdornment from '@mui/material/InputAdornment'

import CustomTextField from '@core/components/mui/TextField'
import InputOptionIcon from './InputOptionIcon'
import { COMMON_STYLES } from '../constants'

const OptionalAnswer = ({ filterType, answerItems: externalAnswerItems, onAnswerItemsChange }) => {
  // 내부 답변 항목 상태 (외부에서 관리하지 않는 경우)
  const [internalAnswerItems, setInternalAnswerItems] = useState([{ id: 1, value: '', checked: false }])
  // 현재 포커스된 답변 항목 ID
  const [focusedInputId, setFocusedInputId] = useState(null)

  // 외부/내부 답변 항목 관리
  const answerItems = externalAnswerItems || internalAnswerItems
  const setAnswerItems = onAnswerItemsChange || setInternalAnswerItems

  // 답변 항목 포커스 핸들러
  const handleFocus = id => {
    setFocusedInputId(id)
  }

  // 답변 항목 포커스 해제 핸들러
  const handleBlur = () => {
    setFocusedInputId(null)
    setAnswerItems(answerItems.map(item => ({ ...item, checked: false })))
  }

  // 답변 내용 변경 핸들러
  const handleAnswerChange = (id, value) => {
    setAnswerItems(answerItems.map(item => (item.id === id ? { ...item, value } : item)))
  }

  // 답변 항목 삭제 핸들러 (최소 1개는 유지)
  const handleRemoveAnswer = id => {
    if (answerItems.length > 1) {
      setAnswerItems(answerItems.filter(item => item.id !== id))
      if (focusedInputId === id) {
        setFocusedInputId(null)
      }
    }
  }

  const dragIconStyles = {
    color: 'var(--mui-palette-secondary-main) !important',
    cursor: 'grab',
    fontSize: '22px !important',
    width: '22px !important',
    height: '22px !important',
    display: 'inline-block',
    lineHeight: 1
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {answerItems.map(item => {
        const isFocused = focusedInputId === item.id
        return (
          <Box key={item.id} sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CustomTextField
              value={item.value}
              placeholder='답변을 입력하세요.'
              onChange={e => handleAnswerChange(item.id, e.target.value)}
              onFocus={() => handleFocus(item.id)}
              onBlur={handleBlur}
              multiline
              sx={{ ...COMMON_STYLES.questionTextField, width: '832px' }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start' sx={{ marginRight: '4px' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Box component='i' className='tabler-menu-2' sx={dragIconStyles} />
                      <InputOptionIcon filterType={filterType} isFocused={isFocused} />
                    </Box>
                  </InputAdornment>
                )
              }}
            />
            <Box
              sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              onClick={() => handleRemoveAnswer(item.id)}
            >
              <i className='tabler-trash text-text.secondary' style={{ fontSize: '22px' }} />
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

export default OptionalAnswer
