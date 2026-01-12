'use client'
import { useState } from 'react'

import Grid from '@mui/material/Grid2'

import ChannelRadioBox from '../../ChannelRadioBox'
import { TimePresetSelector } from '@components/forms/TimePresetSelector'
import { USE_OPTIONS, AUTO_END_APPLY_CRITERIA_OPTIONS } from '../../const'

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

  // 통합된 시간 변경 핸들러 - SelectTwc와 프리셋 모두 동일한 데이터 형태 사용
  const handleTimeChange = data => {
    if (data?.applyTimeHour) {
      setApplyTimeHour(data.applyTimeHour)
    }
    if (data?.applyTimeMinute) {
      setApplyTimeMinute(data.applyTimeMinute)
    }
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
      <TimePresetSelector
        applyTimeHour={applyTimeHour}
        applyTimeMinute={applyTimeMinute}
        isUsed={isUsed}
        onTimeChange={handleTimeChange}
      />
    </Grid>
  )
}

export default AutoEndSettingView
