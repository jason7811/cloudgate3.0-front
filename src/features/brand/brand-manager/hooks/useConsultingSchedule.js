import { useState, useMemo } from 'react'
import { SCHEDULE_ITEM } from '../lib'
import { generateTimeOptions } from '@/utils/formatters'

// 운영 시간 옵션 생성 (00:00 ~ 23:55, 5분 단위)
const timeOptions = generateTimeOptions({ interval: 5 })

export const useConsultingSchedule = () => {
  // 디폴트 값: 월~토 체크, 09:00~18:00, 24시간 운영 off, 상담 접수 on
  const [schedules, setSchedules] = useState([
    {
      id: 1,
      days: 'mon,tue,wed,thu,fri,sat',
      startTime: '09:00',
      endTime: '18:00',
      is24Hours: false,
      anchorEl: null
    }
  ])

  const [counselRegistration, setCounselRegistration] = useState('used')
  const [operationType, setOperationType] = useState('all') // 'all': 운영 일정 외 상담 전환, 'schedule': 운영 일정 외 상담 전환 안 함
  const [lunchStartTime, setLunchStartTime] = useState('12:00')
  const [lunchEndTime, setLunchEndTime] = useState('13:00')
  const [lunchAnchorEl, setLunchAnchorEl] = useState(null)
  const lunchOpen = Boolean(lunchAnchorEl)
  const [redirectUrl, setRedirectUrl] = useState('')
  const [lunchBlockEnabled, setLunchBlockEnabled] = useState(false)

  // 이미 사용된 요일들을 계산
  const usedDays = useMemo(() => {
    const allUsedDays = new Set()
    schedules.forEach(schedule => {
      if (schedule.days) {
        schedule.days.split(',').forEach(day => {
          if (day) allUsedDays.add(day)
        })
      }
    })
    return Array.from(allUsedDays)
  }, [schedules])

  // 더 이상 추가할 수 있는 요일이 있는지 확인
  const canAddSchedule = useMemo(() => {
    return usedDays.length < SCHEDULE_ITEM.data.length
  }, [usedDays])

  // 스케줄 업데이트 (범용 핸들러)
  const updateSchedule = (scheduleId, updates) => {
    setSchedules(prev => prev.map(s => (s.id === scheduleId ? { ...s, ...updates } : s)))
  }

  // 스케줄 추가
  const handleAddSchedule = () => {
    setSchedules(prev => {
      const newId = Math.max(...prev.map(s => s.id), 0) + 1
      return [
        ...prev,
        {
          // 추가 시 기본값: 요일 체크 off, 09:00~18:00, 24시간 운영 off
          id: newId,
          days: '',
          startTime: '09:00',
          endTime: '18:00',
          is24Hours: false
        }
      ]
    })
  }

  // 스케줄 삭제
  const handleDeleteSchedule = scheduleId => {
    setSchedules(prev => prev.filter(s => s.id !== scheduleId))
  }

  // 요일 변경
  const handleScheduleDaysChange = (scheduleId, data) => {
    updateSchedule(scheduleId, { days: data[SCHEDULE_ITEM.id] || '' })
  }

  // 시간 변경 (시작/종료 통합)
  const handleTimeChange = (scheduleId, type, time) => {
    if (type === 'start') {
      updateSchedule(scheduleId, { startTime: time })
    } else if (type === 'end') {
      updateSchedule(scheduleId, { endTime: time, anchorEl: null })
    }
  }

  // 24시간 운영 토글
  const handle24HoursToggle = (scheduleId, checked) => {
    setSchedules(prev => {
      const targetSchedule = prev.find(s => s.id === scheduleId)
      return prev.map(s =>
        s.id === scheduleId
          ? {
              ...s,
              is24Hours: checked,
              startTime: checked ? '00:00' : targetSchedule?.startTime || '09:00',
              endTime: checked ? '24:00' : targetSchedule?.endTime || '18:00'
            }
          : s
      )
    })
  }

  // 메뉴 열기/닫기
  const handleTimeMenuToggle = (scheduleId, event) => {
    updateSchedule(scheduleId, { anchorEl: event ? event.currentTarget : null })
  }

  // 점심 시간 변경
  const handleLunchTimeChange = (type, time) => {
    if (type === 'start') {
      setLunchStartTime(time)
    } else {
      setLunchEndTime(time)
      setLunchAnchorEl(null)
    }
  }

  // 점심 시간 메뉴 열기/닫기
  const handleLunchMenuToggle = event => {
    setLunchAnchorEl(event ? event.currentTarget : null)
  }

  return {
    schedules,
    counselRegistration,
    setCounselRegistration,
    operationType,
    setOperationType,
    lunchStartTime,
    lunchEndTime,
    lunchAnchorEl,
    lunchOpen,
    redirectUrl,
    setRedirectUrl,
    lunchBlockEnabled,
    setLunchBlockEnabled,
    usedDays,
    canAddSchedule,
    timeOptions,
    SCHEDULE_ITEM,
    handleAddSchedule,
    handleDeleteSchedule,
    handleScheduleDaysChange,
    handleTimeChange,
    handle24HoursToggle,
    handleTimeMenuToggle,
    handleLunchTimeChange,
    handleLunchMenuToggle
  }
}
