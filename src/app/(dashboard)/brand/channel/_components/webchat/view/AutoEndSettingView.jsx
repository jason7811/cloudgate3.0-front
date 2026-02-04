'use client'
import { useState, useEffect } from 'react'

import Grid from '@mui/material/Grid2'

import ChannelRadioBox from '../../ChannelRadioBox'
import { TimePresetSelector } from '@/components/forms/PresetSelector'
import { USE_OPTIONS, AUTO_END_APPLY_CRITERIA_OPTIONS } from '../../const'

/*
  AutoEndSettingView
  - props:
    - initialConfig: object | null  (API data or API response wrapper)
    - onChange: function(payload) optional - payload: { use: 'used'|'unused', applyCriteria, timeoutSec }
*/

const secondsToHourMinuteStrings = seconds => {
  const sec = Number(seconds) || 0
  const hours = Math.floor(sec / 3600)
  const minutes = Math.floor((sec % 3600) / 60)
  return {
    applyTimeHour: `${hours}hours`,
    applyTimeMinute: `${minutes}minutes`
  }
}

const hourMinuteStringsToSeconds = (hourStr, minuteStr) => {
  const hours = parseInt((hourStr || '0').replace('hours', ''), 10) || 0
  const minutes = parseInt((minuteStr || '0').replace('minutes', ''), 10) || 0
  return hours * 3600 + minutes * 60
}

const normalizeUse = raw => {
  if (raw === true) return 'used'
  if (raw === false) return 'unused'
  if (typeof raw === 'string') {
    const lower = raw.toLowerCase()
    if (lower === 'used' || lower === 'true' || lower === '1') return 'used'
    return 'unused'
  }
  return 'unused'
}

const AutoEndSettingView = ({ initialConfig = null, onChange = null }) => {
  const [autoEndUse, setAutoEndUse] = useState('unused')
  const [applyCriteria, setApplyCriteria] = useState('availableTime')
  const [applyTimeHour, setApplyTimeHour] = useState('0hours')
  const [applyTimeMinute, setApplyTimeMinute] = useState('0minutes')

  const isUsed = autoEndUse === 'used'

  useEffect(() => {
    if (!initialConfig) {
      return
    }

    // initialConfig may be { code, message, data } or just data
    const payload = initialConfig?.data ?? initialConfig

    // useWebChatAutoClose -> 'used'|'unused'
    const normalizedUse = normalizeUse(payload?.useWebChatAutoClose ?? payload?.use ?? payload?.enabled)
    setAutoEndUse(normalizedUse)

    // includingNonWorkingHours -> 적용 기준 매핑
    if (typeof payload?.includingNonWorkingHours === 'boolean') {
      setApplyCriteria(payload.includingNonWorkingHours ? 'includingNonWorkingHours' : 'availableTime')
    } else {
      setApplyCriteria(payload?.applyCriteria ?? payload?.apply_criteria ?? 'availableTime')
    }

    // autoCloseDuration (API: minutes) -> seconds 변환 후 시간/분으로 설정
    const durationMinutes =
      payload?.autoCloseDuration ??
      payload?.auto_close_duration ??
      payload?.timeoutMinutes ??
      payload?.timeoutMin ??
      payload?.timeout ??
      0

    const timeoutSec = Number(durationMinutes || 0) * 60
    const { applyTimeHour: h, applyTimeMinute: m } = secondsToHourMinuteStrings(timeoutSec)
    setApplyTimeHour(h)
    setApplyTimeMinute(m)
  }, [initialConfig])

  // Notify parent when internal values change (normalized)
  useEffect(() => {
    if (typeof onChange === 'function') {
      const timeoutSec = hourMinuteStringsToSeconds(applyTimeHour, applyTimeMinute)
      onChange({
        use: autoEndUse, // 'used' | 'unused'
        applyCriteria,
        timeoutSec
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoEndUse, applyCriteria, applyTimeHour, applyTimeMinute])

  const handleAutoEndUseChange = event => {
    setAutoEndUse(event.target.value)
  }

  const handleApplyCriteriaChange = event => {
    setApplyCriteria(event.target.value)
  }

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
