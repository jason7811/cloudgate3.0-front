'use client'
import { useState } from 'react'

import Grid from '@mui/material/Grid2'
import ButtonGroup from '@mui/material/ButtonGroup'
import Button from '@mui/material/Button'
import { Box } from '@mui/material'

import { SelectTwc } from '@/components/forms/SelectTwc'

import ChannelRadioBox from '../../ChannelRadioBox'
import {
  AUTO_END_TIME_HOUR_OPTIONS,
  AUTO_END_TIME_MINUTE_OPTIONS,
  USE_OPTIONS,
  AUTO_END_TIME_PRESETS,
  AUTO_END_APPLY_CRITERIA_OPTIONS
} from '../../const'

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

  const isUsed = autoEndUse === 'used'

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

  const handlePresetSelect = (hour, minute) => {
    setApplyTimeHour(hour)
    setApplyTimeMinute(minute)
  }

  return (
    <Grid container direction='column'>
      <ChannelRadioBox
        title='상담 자동 종료 시간 사용 설정'
        options={USE_OPTIONS}
        value={autoEndUse}
        onChange={handleAutoEndUseChange}
        name='auto-end-use-radio-group'
      />
      <ChannelRadioBox
        title='적용 기준'
        options={AUTO_END_APPLY_CRITERIA_OPTIONS}
        value={applyCriteria}
        onChange={handleApplyCriteriaChange}
        name='apply-criteria-radio-group'
        disabled={!isUsed}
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
              isDisabled={!isUsed}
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
              isDisabled={!isUsed}
            />
          </Box>
        </Grid>
        <Grid size='auto'>
          <ButtonGroup variant='outlined' color='primary' disabled={!isUsed}>
            {AUTO_END_TIME_PRESETS.map(preset => (
              <TimePresetButton
                key={preset.label}
                label={preset.label}
                hour={preset.hour}
                minute={preset.minute}
                currentHour={applyTimeHour}
                currentMinute={applyTimeMinute}
                onSelect={() => handlePresetSelect(preset.hour, preset.minute)}
              />
            ))}
          </ButtonGroup>
        </Grid>
      </Grid>
    </Grid>
  )
}

export default AutoEndSettingView
