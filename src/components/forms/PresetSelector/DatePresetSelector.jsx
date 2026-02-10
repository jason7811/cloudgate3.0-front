'use client'

import React, { useState, useCallback } from 'react'

import { Box } from '@mui/material'
import ButtonGroup from '@mui/material/ButtonGroup'
import Button from '@mui/material/Button'
import { format } from 'date-fns'

import CustomTextField from '@/@core/components/mui/TextField'
import { getDateRangeFromPreset } from '@/utils/date/getDateRangeFromPreset'
import AppReactDatepicker from '@/components/inputs/DatePicker/AppReactDatepicker'

// 페이지에서 presets 미지정 시 사용할 기본 프리셋
const DEFAULT_PRESETS = [
  { label: '오늘', days: 0 },
  { label: '3일', days: 3 },
  { label: '7일', days: 7 },
  { label: '1개월', days: '1m' }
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

/**
 * @param {Array<{ label: string, days: number | '1m' | 'all' }>} [presets] - 페이지별 프리셋 버튼 목록. 미지정 시 기본(오늘/3일/7일/1개월) 사용
 */
const DatePresetSelector = ({
  startDate: controlledStartDate,
  endDate: controlledEndDate,
  onDateRangeChange,
  selectedPreset: controlledSelectedPreset,
  onPresetChange,
  label = '검색 기간',
  presets: presetsProp,
  useAll = false
}) => {
  const presets = presetsProp && presetsProp.length > 0 ? presetsProp : DEFAULT_PRESETS
  // 내부 상태 (uncontrolled 모드용)
  const [internalStartDate, setInternalStartDate] = useState(null)
  const [internalEndDate, setInternalEndDate] = useState(null)
  const [internalSelectedPresetDays, setInternalSelectedPresetDays] = useState(null)

  // controlled/uncontrolled 모드 결정
  const isControlled = controlledStartDate !== undefined && controlledEndDate !== undefined
  const startDate = isControlled ? controlledStartDate : internalStartDate
  const endDate = isControlled ? controlledEndDate : internalEndDate

  // 공통 유틸 사용 (utils/date/getDateRangeFromPreset)
  const getDateRange = useCallback(days => getDateRangeFromPreset(days), [])

  // selectedPreset 미전달 시: startDate/endDate로 일치하는 프리셋 도출
  const getPresetFromDateRange = useCallback(
    (s, e) => {
      if (!s && !e) return useAll ? 'all' : null
      if (!s || !e) return null
      const fmt = (d) => format(d, 'yyyy-MM-dd')
      for (const preset of presets) {
        const { startDate: es, endDate: ee } = getDateRange(preset.days)
        if (fmt(s) === fmt(es) && fmt(e) === fmt(ee)) return preset.days
      }
      return null
    },
    [presets, getDateRange, useAll]
  )

  let selectedPresetDays = null
  const isPresetControlled = controlledSelectedPreset !== undefined

  if (isPresetControlled) {
    if (controlledSelectedPreset === null || controlledSelectedPreset === '') {
      selectedPresetDays = null
    } else if (typeof controlledSelectedPreset === 'object') {
      if (controlledSelectedPreset.days !== undefined) {
        selectedPresetDays = controlledSelectedPreset.days
      } else if (controlledSelectedPreset.label === '전체') {
        selectedPresetDays = 'all'
      }
    } else if (typeof controlledSelectedPreset === 'string') {
      if (controlledSelectedPreset === '전체' || controlledSelectedPreset === 'all') {
        selectedPresetDays = 'all'
      } else {
        const preset = presets.find(p => p.label === controlledSelectedPreset)
        selectedPresetDays = preset ? preset.days : null
      }
    }
  } else {
    selectedPresetDays = getPresetFromDateRange(startDate, endDate) ?? internalSelectedPresetDays
  }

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

  // UI 표시 포맷: 2025-06-30 ~ 2025-07-06
  const displayFormat = 'yyyy-MM-dd'
  const dateRangeText = isAllSelected
    ? ''
    : startDate && endDate
      ? `${format(startDate, displayFormat)} ~ ${format(endDate, displayFormat)}`
      : ''

  const placeholderText = 'yyyy-MM-dd ~ yyyy-MM-dd'

  const CustomRangeInput = React.forwardRef(({ value, onClick, ...rest }, ref) => (
    <CustomTextField
      {...rest}
      ref={ref}
      fullWidth
      label={label}
      value={dateRangeText}
      placeholder={placeholderText}
      onClick={onClick}
      readOnly
    />
  ))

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
          dateFormat={displayFormat}
          placeholderText={placeholderText}
          customInput={<CustomRangeInput />}
        />
      </Box>
      {/* ButtonGroup이 차지하는 영역 - 필요한 만큼만 */}
      <ButtonGroup variant='outlined' color='primary' sx={{ width: 'fit-content', height: 'fit-content' }}>
        {useAll && (
          <DatePresetButton label='전체' days='all' currentDays={selectedPresetDays} onSelect={handleAllClick} />
        )}
        {presets.map(preset => (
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
