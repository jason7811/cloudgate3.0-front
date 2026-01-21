'use client'

import { useState, useCallback, useEffect } from 'react'
import { Box } from '@mui/material'
import ButtonGroup from '@mui/material/ButtonGroup'
import Button from '@mui/material/Button'
import { format } from 'date-fns'

import CustomTextField from '@/@core/components/mui/TextField'
import AppReactDatepicker from '@/components/inputs/DatePicker/AppReactDatepicker'

// 날짜 프리셋 타입
const DATE_PRESETS = [
  { label: '오늘', days: 0 },
  { label: '3일', days: 3 },
  { label: '7일', days: 7 },
  { label: '1개월', days: 30 }
]

// 날짜 프리셋 버튼 컴포넌트
const DatePresetButton = ({ label, days, currentDays, onSelect }) => {
  const isSelected = currentDays === days || (days === 'all' && currentDays === 'all')

  return (
    <Button
      onClick={onSelect}
      sx={{
        backgroundColor: isSelected ? 'var(--mui-palette-primary-lightOpacity) !important' : 'transparent',
        flex: 1,
        whiteSpace: 'nowrap',
        minWidth: 'fit-content',
        px: 5
      }}
    >
      {label}
    </Button>
  )
}

const DatePresetSelector = ({
  startDate: controlledStartDate,
  endDate: controlledEndDate,
  onDateRangeChange,
  selectedPreset: controlledSelectedPreset,
  onPresetChange,
  label = '검색 기간',
  defaultPreset = true,
  useAll = false
}) => {
  // 내부 상태 (uncontrolled 모드용)
  const [internalStartDate, setInternalStartDate] = useState(null)
  const [internalEndDate, setInternalEndDate] = useState(null)
  const [internalSelectedPresetDays, setInternalSelectedPresetDays] = useState(null)

  // controlled/uncontrolled 모드 결정
  const isControlled = controlledStartDate !== undefined && controlledEndDate !== undefined
  const startDate = isControlled ? controlledStartDate : internalStartDate
  const endDate = isControlled ? controlledEndDate : internalEndDate

  // selectedPreset에서 days 추출 (string이면 매칭, object면 days 사용)
  let selectedPresetDays = null
  
  // controlled 모드인지 확인
  const isPresetControlled = controlledSelectedPreset !== undefined
  
  if (isPresetControlled) {
    // controlled 모드: controlledSelectedPreset 값 사용
    if (controlledSelectedPreset === null || controlledSelectedPreset === '') {
      // 명시적으로 null이거나 빈 문자열인 경우 (날짜 직접 선택 시 또는 초기 상태)
      selectedPresetDays = null
    } else if (typeof controlledSelectedPreset === 'object') {
      // 객체인 경우
      if (controlledSelectedPreset.days !== undefined) {
        selectedPresetDays = controlledSelectedPreset.days
      } else if (controlledSelectedPreset.label === '전체') {
        selectedPresetDays = 'all'
      }
    } else if (typeof controlledSelectedPreset === 'string') {
      // 문자열인 경우
      if (controlledSelectedPreset === '전체' || controlledSelectedPreset === 'all') {
        selectedPresetDays = 'all'
      } else {
        const preset = DATE_PRESETS.find(p => p.label === controlledSelectedPreset)
        selectedPresetDays = preset ? preset.days : null
      }
    }
  } else {
    // uncontrolled 모드: 내부 상태 사용
    selectedPresetDays = internalSelectedPresetDays
  }

  // 날짜 범위 계산 함수
  const getDateRange = useCallback(days => {
    const endDate = new Date()
    endDate.setHours(23, 59, 59, 999)

    const startDate = new Date()
    if (days === 0) {
      // 오늘
      startDate.setHours(0, 0, 0, 0)
    } else {
      startDate.setDate(startDate.getDate() - days)
      startDate.setHours(0, 0, 0, 0)
    }

    return { startDate, endDate }
  }, [])

  // 초기 날짜 설정 (1개월) - 날짜만 설정하고 프리셋은 선택하지 않음
  useEffect(() => {
    if (defaultPreset) {
      if (!isControlled && !internalStartDate && !internalEndDate) {
        const { startDate, endDate } = getDateRange(30)
        setInternalStartDate(startDate)
        setInternalEndDate(endDate)
        // 프리셋은 선택하지 않음 (internalSelectedPresetDays는 null로 유지)
      } else if (isControlled && !controlledStartDate && !controlledEndDate) {
        // controlled 모드에서 초기값이 없으면 콜백으로 설정
        const { startDate, endDate } = getDateRange(30)
        onDateRangeChange?.([startDate, endDate])
        // 프리셋은 선택하지 않음
      }
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // 날짜 범위 변경 핸들러
  const handleDateRangeChange = useCallback(
    dates => {
      const [start, end] = dates

      if (isControlled) {
        onDateRangeChange?.(dates)
        // 커스텀 날짜 선택 시 프리셋 해제 (날짜가 모두 선택된 경우에만)
        if (start && end) {
          onPresetChange?.(null)
        }
      } else {
        setInternalStartDate(start)
        setInternalEndDate(end)
        setInternalSelectedPresetDays(null) // 커스텀 날짜 선택 시 프리셋 해제
        onDateRangeChange?.(dates)
      }
    },
    [isControlled, onDateRangeChange, onPresetChange]
  )

  // "전체" 프리셋 클릭 핸들러
  const handleAllClick = useCallback(() => {
    const allPreset = { label: '전체', days: 'all' }
    
    if (isControlled) {
      onPresetChange?.(allPreset)
      onDateRangeChange?.([null, null])
    } else {
      setInternalStartDate(null)
      setInternalEndDate(null)
      setInternalSelectedPresetDays('all')
      onPresetChange?.(allPreset)
      onDateRangeChange?.([null, null])
    }
  }, [isControlled, onPresetChange, onDateRangeChange, startDate, endDate])

  // 날짜 프리셋 버튼 클릭 핸들러
  const handlePresetClick = useCallback(
    preset => {
      const { startDate, endDate } = getDateRange(preset.days)

      if (isControlled) {
        onPresetChange?.(preset)
        onDateRangeChange?.([startDate, endDate])
      } else {
        setInternalStartDate(startDate)
        setInternalEndDate(endDate)
        setInternalSelectedPresetDays(preset.days)
        onPresetChange?.(preset)
        onDateRangeChange?.([startDate, endDate])
      }
    },
    [getDateRange, isControlled, onPresetChange, onDateRangeChange]
  )

  // 날짜 범위 표시 텍스트
  // "전체" 선택 시 빈 문자열로 설정하고 placeholder로 표시
  // startDate와 endDate가 모두 null이고 useAll이 true인 경우도 "전체" 상태로 간주
  const isAllSelected = selectedPresetDays === 'all' || (useAll && !startDate && !endDate)
  const dateRangeText = isAllSelected
    ? ''
    : startDate && endDate
      ? `${format(startDate, 'yyyy-MM-dd')} ~ ${format(endDate, 'yyyy-MM-dd')}`
      : ''
  
  const placeholderText = isAllSelected
    ? '0000-00-00 ~ 0000-00-00'
    : startDate && endDate
      ? ''
      : '0000-00-00 ~ 0000-00-00'

  return (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
      {/* 날짜 선택기가 차지하는 영역 - 남은 공간 모두 차지 */}
      <Box sx={{ flex: 1 }}>
        <AppReactDatepicker
          selectsRange
          monthsShown={2}
          endDate={endDate}
          startDate={startDate}
          id='date-preset-selector'
          selected={startDate}
          onChange={handleDateRangeChange}
          dateFormat='yyyy-MM-dd'
          placeholderText={placeholderText}
          customInput={
            <CustomTextField 
              fullWidth 
              label={label} 
            />
          }
        />
      </Box>
      {/* ButtonGroup이 차지하는 영역 - 필요한 만큼만 */}
      <ButtonGroup variant='outlined' color='primary' sx={{ width: 'fit-content', height: 'fit-content' }}>
        {useAll && (
          <DatePresetButton
            label='전체'
            days='all'
            currentDays={selectedPresetDays}
            onSelect={handleAllClick}
          />
        )}
        {DATE_PRESETS.map(preset => (
          <DatePresetButton
            key={preset.label}
            label={preset.label}
            days={preset.days}
            currentDays={selectedPresetDays}
            onSelect={() => handlePresetClick(preset)}
          />
        ))}
      </ButtonGroup>
    </Box>
  )
}

export default DatePresetSelector
