'use client'

/**
 * 객관식 답변 컴포넌트
 * 객관식 단일/복수 답변 항목을 입력하고 관리하는 컴포넌트
 */
import { useState, useEffect, useRef, useCallback } from 'react'

// Third-party imports
import { useDragAndDrop } from '@formkit/drag-and-drop/react'
import { animations } from '@formkit/drag-and-drop'

/* MUI Components */
import Box from '@mui/material/Box'
import InputAdornment from '@mui/material/InputAdornment'

/* Custom Components */
import CustomTextField from '@core/components/mui/TextField'
import { QuestionInputStyle, AnswerOptionIcon } from '../style'

const OptionalAnswer = ({ filterType, answerItems: externalAnswerItems, onAnswerItemsChange, saveFieldError }) => {
  // 내부 답변 항목 상태 (외부에서 관리하지 않는 경우)
  const [internalAnswerItems, setInternalAnswerItems] = useState([{ id: 1, value: '' }])

  // 현재 포커스된 답변 항목 ID
  const [focusedInputId, setFocusedInputId] = useState(null)

  // 외부/내부 답변 항목 관리
  const answerItems = externalAnswerItems || internalAnswerItems

  // setAnswerItems를 안정적인 함수로 만들기
  const setAnswerItems = useCallback(
    items => {
      if (onAnswerItemsChange) {
        onAnswerItemsChange(items)
      } else {
        setInternalAnswerItems(items)
      }
    },
    [onAnswerItemsChange]
  )

  // Drag and Drop 설정
  const [answersListRef, answersList, setAnswersList] = useDragAndDrop(answerItems, {
    plugins: [animations()],
    dragHandle: '.drag-handle',
    draggable: el => el.classList.contains('item-draggable')
  })

  // 이전 answerItems 값을 추적하기 위한 ref
  const prevAnswerItemsRef = useRef(answerItems)

  // 답변 항목 포커스 핸들러
  const handleFocus = id => {
    setFocusedInputId(id)
  }

  // 답변 항목 포커스 해제 핸들러
  const handleBlur = () => {
    setFocusedInputId(null)
    setAnswerItems(answerItems.map(item => ({ ...item })))
  }

  // 답변 내용 변경 핸들러
  const handleAnswerChange = (id, value) => {
    const updateAnswerItems = answerItems.map(item => (item.id === id ? { ...item, value } : item))

    // 한글 입력 중 깨짐 방지를 위해 answersList도 직접 업데이트
    setAnswersList(prevList => prevList.map(item => (item.id === id ? { ...item, value } : item)))
    setAnswerItems(updateAnswerItems)
  }

  // 답변 항목 삭제 핸들러 (최소 1개는 유지)
  const handleRemoveAnswer = id => {
    if (answerItems.length > 1) {
      const filtered = answerItems.filter(item => item.id !== id)

      setAnswerItems(filtered)

      if (focusedInputId === id) {
        setFocusedInputId(null)
      }
    }
  }

  // Drag and Drop 후 순서 변경 시 외부 상태 업데이트
  useEffect(() => {
    const answerIds = answerItems.map(item => item.id).join(',')
    const listIds = answersList.map(item => item.id).join(',')

    // 드래그 앤 드롭으로 순서가 변경된 경우만 answerItems 업데이트
    if (answerIds !== listIds) {
      setAnswerItems(answersList)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answersList])

  // answerItems 변경 시 answersList 동기화 (외부에서 변경되거나 핸들러에서 변경된 경우)
  useEffect(() => {
    // 이전 값과 비교해서 실제로 변경되었을 때만 업데이트
    const prevItems = prevAnswerItemsRef.current

    // id 비교에서 id 동일해도 value가 달라질수있어서 value 비교로 변경함
    const prevIds = prevItems.map(item => item.value).join(',')
    const currentIds = answerItems.map(item => item.value).join(',')

    // answerItems가 실제로 변경되었을 때만 answersList 동기화
    if (prevIds !== currentIds) {
      setAnswersList(answerItems)
      prevAnswerItemsRef.current = answerItems
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answerItems])

  return (
    <Box ref={answersListRef} sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {answersList.map(item => {
        const isFocused = focusedInputId === item.id

        return (
          <Box key={item.id} className='item-draggable' sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CustomTextField
              value={item.value}
              placeholder='답변을 입력하세요.'
              error={saveFieldError && (!item.value || !item.value.length)}
              helperText={
                saveFieldError && (!item.value || !item.value.length) ? '설문조사 질문 답변을 입력해 주세요.' : ''
              }
              onChange={e => handleAnswerChange(item.id, e.target.value)}
              onFocus={() => handleFocus(item.id)}
              onBlur={handleBlur}
              multiline
              sx={{ ...QuestionInputStyle.questionTextField, width: '832px' }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start' sx={{ marginRight: '4px' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {/* DragNDropIconBtn */}
                      <Box
                        component='i'
                        className='tabler-menu-2 drag-handle'
                        sx={{
                          color: 'var(--mui-palette-secondary-main) !important',
                          cursor: 'grab',
                          fontSize: '22px !important',
                          width: '22px !important',
                          height: '22px !important',
                          display: 'inline-block',
                          lineHeight: 1
                        }}
                      />
                      <AnswerOptionIcon filterType={filterType} isFocused={isFocused} />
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
