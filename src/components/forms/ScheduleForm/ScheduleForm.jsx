'use client'

import { useEffect } from 'react'

/* Custom Components Imports */
import AddScheduleBtn from './AddScheduleBtn'
import ScheduleItemForm from './ScheduleItemForm'
import { useScheduleForm } from './hooks'

const ScheduleForm = ({ initialSchedules, onSchedulesChange, checkboxLabel }) => {
  const {
    schedules,
    usedDays,
    canAddSchedule,
    handleAddSchedule,
    handleDeleteSchedule,
    handleScheduleDaysChange,
    handleTimeChange,
    handle24HoursToggle,
    handleTimeMenuToggle
  } = useScheduleForm(initialSchedules)

  // schedules가 변경될 때마다 부모 컴포넌트에 알림
  useEffect(() => {
    if (onSchedulesChange) {
      onSchedulesChange(schedules)
    }
  }, [schedules, onSchedulesChange])

  return (
    <>
      <AddScheduleBtn onClick={handleAddSchedule} disabled={!canAddSchedule} />

      {schedules.map((schedule, index) => {
        // 현재 스케줄을 제외한 다른 스케줄들에서 사용된 요일들
        const otherSchedulesUsedDays = schedules
          .filter(s => s.id !== schedule.id)
          .flatMap(s => (s.days ? s.days.split(',').filter(d => d) : []))

        return (
          <ScheduleItemForm
            key={schedule.id}
            schedule={schedule}
            index={index}
            otherSchedulesUsedDays={otherSchedulesUsedDays}
            onDaysChange={handleScheduleDaysChange}
            onTimeChange={handleTimeChange}
            on24HoursToggle={handle24HoursToggle}
            onTimeMenuToggle={handleTimeMenuToggle}
            onDelete={handleDeleteSchedule}
            canDelete={schedules.length > 1}
            checkboxLabel={checkboxLabel}
          />
        )
      })}
    </>
  )
}

export default ScheduleForm
