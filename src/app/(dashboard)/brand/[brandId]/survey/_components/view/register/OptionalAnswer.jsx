'use client'

import { useState } from 'react'

import Box from '@mui/material/Box'
import Radio from '@mui/material/Radio'
import Checkbox from '@mui/material/Checkbox'
import InputAdornment from '@mui/material/InputAdornment'
import CustomTextField from '@/@core/components/mui/TextField'

const OptionalAnswer = ({ filterType, answerItems: externalAnswerItems, onAnswerItemsChange, onAddAnswer }) => {
  const [internalAnswerItems, setInternalAnswerItems] = useState([{ id: 1, value: '', checked: false }])
  const [focusedInputId, setFocusedInputId] = useState(null)

  // 외부에서 answerItems를 관리하는 경우와 내부에서 관리하는 경우 모두 지원
  const answerItems = externalAnswerItems || internalAnswerItems
  const setAnswerItems = onAnswerItemsChange || setInternalAnswerItems

  // 포커스 상태에 따라 Radio/Checkbox 자동 선택/해제
  const handleFocus = id => {
    setFocusedInputId(id)
  }

  // 포커스가 벗어나면 포커스 해제
  const handleBlur = () => {
    setFocusedInputId(null)
    // 포커스가 벗어나면 모든 항목의 checked를 false로 설정
    setAnswerItems(answerItems.map(item => ({ ...item, checked: false })))
  }

  // 답변 변경 시 답변 업데이트
  const handleAnswerChange = (id, value) => {
    setAnswerItems(answerItems.map(item => (item.id === id ? { ...item, value } : item)))
  }

  const handleRemoveAnswer = id => {
    if (answerItems.length > 1) {
      setAnswerItems(answerItems.filter(item => item.id !== id))
      // 제거된 항목에 포커스가 있었다면 포커스 해제
      if (focusedInputId === id) {
        setFocusedInputId(null)
      }
    }
  }

  const getIconColor = isFocused => {
    return isFocused ? 'var(--mui-palette-primary-main)' : 'var(--mui-palette-customColors-inputBorder)'
  }

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {answerItems.map((item, _) => {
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
                sx={{
                  width: '832px'
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start' sx={{ marginRight: '10px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Box
                          component='i'
                          className='tabler-menu-2'
                          style={{
                            color: 'var(--mui-palette-secondary-main) !important',
                            cursor: 'grab',
                            fontSize: '24px',
                            width: '24px',
                            height: '24px',
                            display: 'inline-block',
                            lineHeight: 1
                          }}
                          sx={{
                            '&::before': {
                              fontSize: '24px !important',
                              width: '24px !important',
                              height: '24px !important'
                            }
                          }}
                        />
                        {filterType === 'single' && (
                          <Radio
                            value={item.id}
                            checked={isFocused}
                            sx={{
                              padding: '6px',
                              pointerEvents: 'none', // 클릭 비활성화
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
                            }}
                          />
                        )}
                        {filterType === 'multiple' && (
                          <Checkbox
                            checked={isFocused}
                            sx={{
                              padding: '6px',
                              pointerEvents: 'none', // 클릭 비활성화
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
                            }}
                          />
                        )}
                      </Box>
                    </InputAdornment>
                  )
                }}
              />
              <Box
                sx={{
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  marginLeft: '10px'
                }}
                onClick={() => handleRemoveAnswer(item.id)}
              >
                <i
                  className='tabler-circle-x'
                  style={{
                    color: getIconColor(isFocused),
                    fontSize: '20px'
                  }}
                />
              </Box>
            </Box>
          )
        })}
      </Box>
    </>
  )
}

export default OptionalAnswer
