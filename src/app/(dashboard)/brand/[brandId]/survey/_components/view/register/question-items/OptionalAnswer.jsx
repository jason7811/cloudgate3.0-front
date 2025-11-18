'use client'

/**
 * 객관식 답변 컴포넌트
 * 객관식 단일/복수 답변 항목을 입력하고 관리하는 컴포넌트
 */
import { useState, useEffect } from 'react'

// Third-party imports
import { useDragAndDrop } from '@formkit/drag-and-drop/react'
import { animations } from '@formkit/drag-and-drop'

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

  // Drag and Drop 설정
  const [answersListRef, answersList, setAnswersList] = useDragAndDrop(answerItems, {
    plugins: [animations()],
    dragHandle: '.drag-handle',
    draggable: el => el.classList.contains('item-draggable')
  })

  // 답변 항목 포커스 핸들러
  const handleFocus = id => {
    setFocusedInputId(id)
  }

  // 답변 항목 포커스 해제 핸들러
  const handleBlur = () => {
    setFocusedInputId(null)
    setAnswerItems(answersList.map(item => ({ ...item, checked: false })))
  }

  // 답변 내용 변경 핸들러
  const handleAnswerChange = (id, value) => {
    setAnswerItems(answersList.map(item => (item.id === id ? { ...item, value } : item)))
  }

  // 답변 항목 삭제 핸들러 (최소 1개는 유지)
  const handleRemoveAnswer = id => {
    if (answersList.length > 1) {
      const filtered = answersList.filter(item => item.id !== id)
      setAnswerItems(filtered)
      if (focusedInputId === id) {
        setFocusedInputId(null)
      }
    }
  }

  // Drag and Drop 후 순서 변경 시 외부 상태 업데이트
  useEffect(() => {
    if (
      answersList.length !== answerItems.length ||
      answersList.some((item, index) => item.id !== answerItems[index]?.id)
    ) {
      setAnswerItems(answersList)
    }
  }, [answersList])

  // answerItems 변경 시 answersList 동기화 (외부에서 변경되거나 핸들러에서 변경된 경우)
  useEffect(() => {
    const answerIds = answerItems.map(item => item.id).join(',')
    const listIds = answersList.map(item => item.id).join(',')
    if (answerIds !== listIds) {
      setAnswersList(answerItems)
    }
  }, [answerItems])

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
    <Box ref={answersListRef} sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {answersList.map(item => {
        const isFocused = focusedInputId === item.id
        return (
          <Box key={item.id} className='item-draggable' sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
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
                      <Box component='i' className='tabler-menu-2 drag-handle' sx={dragIconStyles} />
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
