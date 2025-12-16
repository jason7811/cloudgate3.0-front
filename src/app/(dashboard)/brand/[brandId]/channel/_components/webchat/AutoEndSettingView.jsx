'use client'
import { useState } from 'react'
import ChannelRadioBox from '../ChannelRadioBox'
import Grid from '@mui/material/Grid2'
import ButtonGroup from '@mui/material/ButtonGroup'
import Button from '@mui/material/Button'
import { Box } from '@mui/material'
import { SelectTwc } from '@/components/SelectTwc'
import { AUTO_END_TIME_HOUR_OPTIONS, AUTO_END_TIME_MINUTE_OPTIONS } from '../const'

const AutoEndSettingView = () => {
  const [autoEndUse, setAutoEndUse] = useState('unused')
  const [applyCriteria, setApplyCriteria] = useState('')
  const [applyTimeHour, setApplyTimeHour] = useState('0hours')
  const [applyTimeMinute, setApplyTimeMinute] = useState('0minutes')

  const options = [
    { value: 'used', label: '사용' },
    { value: 'unused', label: '사용 안 함' }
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
        options={options}
        value={autoEndUse}
        onChange={handleAutoEndUseChange}
        name='auto-end-use-radio-group'
      />
      <ChannelRadioBox
        title='적용 기준'
        options={options}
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
            <Button
              value='30min'
              onClick={() => {
                setApplyTimeHour('0hours')
                setApplyTimeMinute('30minutes')
              }}
              sx={{
                backgroundColor:
                  applyTimeHour === '0hours' && applyTimeMinute === '30minutes'
                    ? 'var(--mui-palette-primary-lightOpacity)'
                    : 'transparent'
              }}
            >
              30분
            </Button>
            <Button
              value='2hours'
              onClick={() => {
                setApplyTimeHour('2hours')
                setApplyTimeMinute('0minutes')
              }}
              sx={{
                backgroundColor:
                  applyTimeHour === '2hours' && applyTimeMinute === '0minutes'
                    ? 'var(--mui-palette-primary-lightOpacity)'
                    : 'transparent'
              }}
            >
              2시간
            </Button>

            <Button
              value='6hours'
              onClick={() => {
                setApplyTimeHour('6hours')
                setApplyTimeMinute('0minutes')
              }}
              sx={{
                backgroundColor:
                  applyTimeHour === '6hours' && applyTimeMinute === '0minutes'
                    ? 'var(--mui-palette-primary-lightOpacity)'
                    : 'transparent'
              }}
            >
              6시간
            </Button>
            <Button
              value='8hours'
              onClick={() => {
                setApplyTimeHour('8hours')
                setApplyTimeMinute('0minutes')
              }}
              sx={{
                backgroundColor:
                  applyTimeHour === '8hours' && applyTimeMinute === '0minutes'
                    ? 'var(--mui-palette-primary-lightOpacity)'
                    : 'transparent'
              }}
            >
              8시간
            </Button>
          </ButtonGroup>
        </Grid>
      </Grid>
    </Grid>
  )
}

export default AutoEndSettingView
