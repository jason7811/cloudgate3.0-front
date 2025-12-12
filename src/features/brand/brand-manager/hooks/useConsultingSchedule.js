import { useState } from 'react'
import { generateTimeOptions } from '@/utils/formatters'

// 운영 시간 옵션 생성 (00:00 ~ 23:55, 5분 단위)
const timeOptions = generateTimeOptions({ interval: 5 })

// 기본 스케줄 값: 월~토 체크, 09:00~18:00, 24시간 운영 off
const defaultSchedule = [
  {
    id: 1,
    days: 'mon,tue,wed,thu,fri,sat',
    startTime: '09:00',
    endTime: '18:00',
    is24Hours: false,
    anchorEl: null
  }
]

// 기본 점심 시간 설정
const defaultLunchTime = {
  startTime: '12:00',
  endTime: '13:00',
  anchorEl: null
}

export const useConsultingSchedule = () => {
  const [schedules, setSchedules] = useState(defaultSchedule)
  const [counselRegistration, setCounselRegistration] = useState('used')
  const [operationType, setOperationType] = useState('all') // 'all': 운영 일정 외 상담 전환, 'schedule': 운영 일정 외 상담 전환 안 함
  const [lunchTime, setLunchTime] = useState(defaultLunchTime)
  const [redirectUrl, setRedirectUrl] = useState('')
  const [lunchBlockEnabled, setLunchBlockEnabled] = useState(false)

  const handleLunchTimeChange = (type, time) => {
    setLunchTime(prev => ({
      ...prev,
      [type === 'start' ? 'startTime' : 'endTime']: time,
      ...(type === 'end' && { anchorEl: null })
    }))
  }

  const handleLunchMenuToggle = event => {
    setLunchTime(prev => ({
      ...prev,
      anchorEl: event ? event.currentTarget : null
    }))
  }

  return {
    schedules,
    setSchedules,
    counselRegistration,
    setCounselRegistration,
    operationType,
    setOperationType,
    lunchTime,
    redirectUrl,
    setRedirectUrl,
    lunchBlockEnabled,
    setLunchBlockEnabled,
    timeOptions,
    handleLunchTimeChange,
    handleLunchMenuToggle
  }
}
