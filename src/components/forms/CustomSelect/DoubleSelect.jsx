'use client'
import { forwardRef, useEffect } from 'react'

import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'

import CustomTextField from '@/@core/components/mui/TextField'

// 시간 문자열을 분 단위로 변환하는 헬퍼 함수
const timeToMinutes = timeString => {
  if (!timeString) return 0
  const [hours, minutes] = timeString.split(':').map(Number)

  return hours * 60 + minutes
}

// 시간 비교 함수
const isTimeBefore = (time1, time2) => {
  return timeToMinutes(time1) <= timeToMinutes(time2)
}

/**
 * DoubleSelect - 좌우로 나뉜 두 개의 선택 메뉴를 가진 컴포넌트
 *
 * @param {Array} options - 선택 옵션 배열 [{ value, label }]
 * @param {string} startValue - 시작 값
 * @param {string} endValue - 종료 값
 * @param {function} onStartChange - 시작 값 변경 핸들러
 * @param {function} onEndChange - 종료 값 변경 핸들러
 * @param {HTMLElement} anchorEl - 메뉴 앵커 엘리먼트
 * @param {boolean} open - 메뉴 열림 상태
 * @param {function} onClose - 메뉴 닫기 핸들러
 * @param {string} startLabel - 시작 라벨 (기본값: "시작 시간")
 * @param {string} endLabel - 종료 라벨 (기본값: "종료 시간")
 * @param {string} displayValue - 표시할 값 (기본값: `${startValue} ~ ${endValue}`)
 * @param {string} label - TextField 레이블
 * @param {string} helperText - TextField helperText
 * @param {string} id - TextField id
 * @param {function} onClick - TextField 클릭 핸들러
 * @param {boolean} disabled - TextField 비활성화 여부
 * @param {object} textFieldProps - TextField에 전달할 추가 props
 */
const DoubleSelect = forwardRef(
  (
    {
      options = [],
      startValue,
      endValue,
      onStartChange,
      onEndChange,
      anchorEl,
      open,
      onClose,
      startLabel = '시작 시간',
      endLabel = '종료 시간',
      displayValue,
      label,
      helperText,
      id,
      onClick,
      disabled = false,
      ...textFieldProps
    },
    ref
  ) => {
    const defaultDisplayValue = displayValue || `${startValue} ~ ${endValue}`

    // 시작 시간이 변경되어 종료 시간보다 늦어지면 종료 시간을 시작 시간으로 조정
    useEffect(() => {
      if (startValue && endValue && isTimeBefore(endValue, startValue)) {
        onEndChange(startValue)
      }
    }, [startValue, endValue, onEndChange])

    // 종료 시간 선택 핸들러 (시작 시간보다 빠른 시간은 선택 불가)
    const handleEndChange = newEndValue => {
      if (startValue && isTimeBefore(newEndValue, startValue)) {
        return // 시작 시간보다 빠른 시간은 선택 불가
      }

      onEndChange(newEndValue)
    }

    return (
      <>
        <CustomTextField
          ref={ref}
          fullWidth
          label={label}
          id={id}
          value={defaultDisplayValue}
          helperText={helperText}
          onClick={disabled ? undefined : onClick}
          disabled={disabled}
          InputProps={{
            readOnly: true
          }}
          {...textFieldProps}
        />
        <Menu
          anchorEl={anchorEl}
          open={!disabled && open}
          onClose={onClose}
          MenuListProps={{
            sx: { p: 0, maxHeight: '290px' }
          }}
        >
          <Box sx={{ display: 'flex', maxHeight: '290px' }}>
            <Box
              sx={{
                flex: 1,
                borderRight: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                flexDirection: 'column',
                maxHeight: '290px',
                alignItems: 'center'
              }}
            >
              <Box
                sx={{
                  height: '48px',
                  width: '120px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Typography variant='subtitle2' color='text.primary'>
                  {startLabel}
                </Typography>
              </Box>
              <Box
                sx={{
                  overflowY: 'auto',
                  flex: 1,
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  '&::-webkit-scrollbar': {
                    width: '8px'
                  },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: 'rgba(0,0,0,0.2)',
                    borderRadius: '4px'
                  }
                }}
              >
                {options.map(option => (
                  <MenuItem
                    key={`start-${option.value}`}
                    onClick={() => onStartChange(option.value)}
                    selected={startValue === option.value}
                    sx={{
                      justifyContent: 'center',
                      width: '85px',
                      '&.Mui-selected': {
                        backgroundColor: 'primary.main',
                        color: 'primary.contrastText',
                        '&:hover': {
                          backgroundColor: 'primary.dark'
                        }
                      }
                    }}
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </Box>
            </Box>
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                maxHeight: '290px',
                alignItems: 'center'
              }}
            >
              <Box
                sx={{
                  height: '48px',
                  width: '120px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Typography variant='subtitle2' color='text.primary'>
                  {endLabel}
                </Typography>
              </Box>
              <Box
                sx={{
                  overflowY: 'auto',
                  flex: 1,
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  '&::-webkit-scrollbar': {
                    width: '8px'
                  },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: 'rgba(0,0,0,0.2)',
                    borderRadius: '4px'
                  }
                }}
              >
                {options.map(option => {
                  const isDisabled = startValue && isTimeBefore(option.value, startValue)

                  return (
                    <MenuItem
                      key={`end-${option.value}`}
                      onClick={() => handleEndChange(option.value)}
                      selected={endValue === option.value}
                      disabled={isDisabled}
                      sx={{
                        justifyContent: 'center',
                        width: '85px',
                        '&.Mui-selected': {
                          backgroundColor: 'primary.main',
                          color: 'primary.contrastText',
                          '&:hover': {
                            backgroundColor: 'primary.dark'
                          }
                        },
                        '&.Mui-disabled': {
                          opacity: 0.4
                        }
                      }}
                    >
                      {option.label}
                    </MenuItem>
                  )
                })}
              </Box>
            </Box>
          </Box>
        </Menu>
      </>
    )
  }
)

DoubleSelect.displayName = 'DoubleSelect'

export default DoubleSelect
