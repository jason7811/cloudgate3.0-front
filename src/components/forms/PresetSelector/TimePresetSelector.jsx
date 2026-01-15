'use client'

import Grid from '@mui/material/Grid2'
import { Box } from '@mui/material'
import ButtonGroup from '@mui/material/ButtonGroup'
import Button from '@mui/material/Button'

// Custom Components Imports
import { SelectTwc } from '@/components/forms/SelectTwc'

// Local Imports
import { AUTO_END_TIME_HOUR_OPTIONS, AUTO_END_TIME_MINUTE_OPTIONS, AUTO_END_TIME_PRESETS } from './const'

// 시간 선택 버튼 컴포넌트
const TimePresetButton = ({ label, hour, minute, currentHour, currentMinute, onSelect }) => {
  const isSelected = currentHour === hour && currentMinute === minute

  return (
    <Button
      onClick={onSelect}
      sx={{
        backgroundColor: isSelected ? 'var(--mui-palette-primary-lightOpacity)' : 'transparent',
        flex: 1,
        whiteSpace: 'nowrap',
        minWidth: 'fit-content',
        px: 2
      }}
    >
      {label}
    </Button>
  )
}

/**
 * 자동 종료 시간 설정 폼 컴포넌트
 */
const TimePresetSelector = ({ applyTimeHour, applyTimeMinute, isUsed, onTimeChange }) => {
  return (
    <Grid container direction='row' spacing={2} sx={{ alignItems: 'flex-end' }}>
      {/* SelectTwc 두 개가 차지하는 영역 - 각각 1/3씩 */}
      <Grid size={3}>
        <SelectTwc
          listData={{
            id: 'applyTimeHour',
            label: '자동종료 시간 설정 (채팅 가능 시간 내)',
            data: AUTO_END_TIME_HOUR_OPTIONS
          }}
          fullWidth
          value={applyTimeHour}
          callbackData={onTimeChange}
          isDisabled={!isUsed}
          menuProps={{
            PaperProps: {
              sx: {
                maxHeight: '348px'
              }
            }
          }}
        />
      </Grid>
      <Grid size={3}>
        <SelectTwc
          listData={{
            id: 'applyTimeMinute',
            data: AUTO_END_TIME_MINUTE_OPTIONS
          }}
          fullWidth
          value={applyTimeMinute}
          callbackData={onTimeChange}
          isDisabled={!isUsed}
        />
      </Grid>
      {/* ButtonGroup이 차지하는 영역 - 1/3 */}
      <Grid size={6}>
        <Box sx={{ height: '100%', display: 'flex', alignItems: 'flex-end' }}>
          <ButtonGroup
            variant='outlined'
            color='primary'
            disabled={!isUsed}
            sx={{ width: '100%', height: 'fit-content' }}
          >
            {AUTO_END_TIME_PRESETS.map(preset => (
              <TimePresetButton
                key={preset.label}
                label={preset.label}
                hour={preset.hour}
                minute={preset.minute}
                currentHour={applyTimeHour}
                currentMinute={applyTimeMinute}
                onSelect={() => onTimeChange({ applyTimeHour: preset.hour, applyTimeMinute: preset.minute })}
              />
            ))}
          </ButtonGroup>
        </Box>
      </Grid>
    </Grid>
  )
}

export default TimePresetSelector
