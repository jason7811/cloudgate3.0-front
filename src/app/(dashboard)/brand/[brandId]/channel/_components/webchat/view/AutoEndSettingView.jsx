'use client'
import { useState } from 'react'

import Grid from '@mui/material/Grid2'
import ButtonGroup from '@mui/material/ButtonGroup'
import Button from '@mui/material/Button'
import { Box } from '@mui/material'

import { SelectTwc } from '@components/SelectTwc'

import ChannelRadioBox from '../../ChannelRadioBox'
import { AUTO_END_TIME_HOUR_OPTIONS, AUTO_END_TIME_MINUTE_OPTIONS } from '../../const'

// 시간 선택 버튼 컴포넌트
const TimePresetButton = ({ label, hour, minute, currentHour, currentMinute, onSelect }) => {
  const isSelected = currentHour === hour && currentMinute === minute

  return (
    <Button
      onClick={onSelect}
      sx={{
        backgroundColor: isSelected ? 'var(--mui-palette-primary-lightOpacity)' : 'transparent'
      }}
    >
      {label}
    </Button>
  )
}

const AutoEndSettingView = () => {
  const [autoEndUse, setAutoEndUse] = useState('unused')
  const [applyCriteria, setApplyCriteria] = useState('availableTime')
  const [applyTimeHour, setApplyTimeHour] = useState('0hours')
  const [applyTimeMinute, setApplyTimeMinute] = useState('0minutes')

  // 시간 프리셋 버튼 설정
  const timePresets = [
    { label: '30분', hour: '0hours', minute: '30minutes' },
    { label: '2시간', hour: '2hours', minute: '0minutes' },
    { label: '6시간', hour: '6hours', minute: '0minutes' },
    { label: '8시간', hour: '8hours', minute: '0minutes' }
  ]

  const autoEndUseOptions = [
    { value: 'used', label: '사용' },
    { value: 'unused', label: '사용 안 함' }
  ]

  const applyCriteriaOptions = [
    { value: 'availableTime', label: '채팅 가능 시간에만' },
    { value: 'outsideWorkTime', label: '근무 외 시간도 포함' }
  ]

  const handleAutoEndUseChange = event => {
    setAutoEndUse(event.target.value)
  }

  const handleApplyCriteriaChange = event => {
    setApplyCriteria(event.target.value)
  }

  const handleApplyTimeHourChange = data => {
    if (data?.applyTimeHour) {
      setApplyTimeHour(data.applyTimeHour)
    }
  }

  const handleApplyTimeMinuteChange = data => {
    if (data?.applyTimeMinute) {
      setApplyTimeMinute(data.applyTimeMinute)
    }
  }

  return (
    <Grid container direction='column'>
      <ChannelRadioBox
        title='상담 자동 종료 시간 사용 설정'
        options={autoEndUseOptions}
        value={autoEndUse}
        onChange={handleAutoEndUseChange}
        name='auto-end-use-radio-group'
      />
      <ChannelRadioBox
        title='적용 기준'
        options={applyCriteriaOptions}
        value={applyCriteria}
        onChange={handleApplyCriteriaChange}
        name='apply-criteria-radio-group'
        disabled={autoEndUse !== 'used'}
      />

      {/* 자동 종료 시간 설정 section */}
      <Grid container direction='row' spacing={2} sx={{ alignItems: 'flex-end' }}>
        <Grid size='auto'>
          <Box sx={{ width: 'fit-content', minWidth: '100px' }}>
            <SelectTwc
              listData={{
                id: 'applyTimeHour',
                label: '자동종료 시간 설정',
                data: AUTO_END_TIME_HOUR_OPTIONS
              }}
              value={applyTimeHour}
              callbackData={handleApplyTimeHourChange}
              isDisabled={autoEndUse !== 'used'}
              menuProps={{
                PaperProps: {
                  sx: {
                    maxHeight: '348px'
                  }
                }
              }}
            />
          </Box>
        </Grid>
        <Grid size='auto'>
          <Box sx={{ width: 'fit-content', minWidth: '100px' }}>
            <SelectTwc
              listData={{
                id: 'applyTimeMinute',
                label: '(채팅 가능 시간 내)',
                data: AUTO_END_TIME_MINUTE_OPTIONS
              }}
              value={applyTimeMinute}
              callbackData={handleApplyTimeMinuteChange}
              isDisabled={autoEndUse !== 'used'}
            />
          </Box>
        </Grid>
        <Grid size='auto'>
          <ButtonGroup variant='outlined' color='primary' disabled={autoEndUse !== 'used'}>
            {timePresets.map(preset => (
              <TimePresetButton
                key={preset.label}
                label={preset.label}
                hour={preset.hour}
                minute={preset.minute}
                currentHour={applyTimeHour}
                currentMinute={applyTimeMinute}
                onSelect={() => {
                  setApplyTimeHour(preset.hour)
                  setApplyTimeMinute(preset.minute)
                }}
              />
            ))}
          </ButtonGroup>
        </Grid>
      </Grid>
    </Grid>
  )
}

export default AutoEndSettingView
