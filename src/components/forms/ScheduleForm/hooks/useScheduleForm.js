'use client'

import { useState, useMemo } from 'react'

import { SCHEDULE_ITEM } from '@/app/(dashboard)/brand/brand-manager/_components/shared'

export const useScheduleForm = (initialSchedules = null) => {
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

  const [schedules, setSchedules] = useState(initialSchedules || defaultSchedule)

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

  // 스케줄 추가 (API에서 id가 문자열(groupKey)로 올 수 있으므로, 새 id는 숫자로 고유 생성)
  const handleAddSchedule = () => {
    setSchedules(prev => {
      const numericIds = prev
        .map(s => s.id)
        .filter(id => typeof id === 'number' && !Number.isNaN(id))
      const newId = numericIds.length ? Math.max(...numericIds, 0) + 1 : 1

      return [
        ...prev,
        {
          // 추가 시 기본값: 요일 체크 off, 09:00~18:00, 24시간 운영 off
          id: newId,
          days: '',
          startTime: '09:00',
          endTime: '18:00',
          is24Hours: false,
          anchorEl: null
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

  // 시간 메뉴 열기/닫기
  const handleTimeMenuToggle = (scheduleId, event) => {
    updateSchedule(scheduleId, { anchorEl: event ? event.currentTarget : null })
  }

  return {
    schedules,
    setSchedules,
    usedDays,
    canAddSchedule,
    handleAddSchedule,
    handleDeleteSchedule,
    handleScheduleDaysChange,
    handleTimeChange,
    handle24HoursToggle,
    handleTimeMenuToggle
  }
}
