import { useState, useMemo } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { selectedEvent, selectedDate, setCurrentMonth, deleteEvent, filterEvents } from '@store/calendar'
import {
  filterEventsByMonth,
  groupEventsByDate,
  sortDateKeys,
  isPastDate
} from '@features/brand/brand-manager/work-calendar/lib/utils'

export const useWorkCalendar = ({ handleAddEventSidebarToggle }) => {
  const dispatch = useDispatch()
  const calendarStore = useSelector(state => state.calendarReducer)
  const currentMonth = calendarStore.currentMonth || new Date()

  const [selectedEventIds, setSelectedEventIds] = useState([])
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [deleteSuccessOpen, setDeleteSuccessOpen] = useState(false)

  // 현재 월의 일정 필터링
  const monthlyEvents = useMemo(() => {
    return filterEventsByMonth(calendarStore.filteredEvents, currentMonth)
  }, [calendarStore.filteredEvents, currentMonth])

  // 날짜별로 그룹화
  const groupedEvents = useMemo(() => {
    return groupEventsByDate(monthlyEvents)
  }, [monthlyEvents])

  // 날짜순으로 정렬
  const sortedDates = useMemo(() => {
    return sortDateKeys(groupedEvents)
  }, [groupedEvents])

  // 월 이동 핸들러 (이전/다음 통합)
  const handleMonthChange = direction => {
    const monthOffset = direction === 'prev' ? -1 : 1
    const newMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + monthOffset, 1)
    dispatch(setCurrentMonth(newMonth))
    setSelectedEventIds([])
  }

  const handlePrevMonth = () => handleMonthChange('prev')
  const handleNextMonth = () => handleMonthChange('next')

  // 삭제 관련 핸들러들
  const handleDeleteSelected = () => {
    if (selectedEventIds.length === 0) return
    setDeleteConfirmOpen(true)
  }

  const handleDeleteConfirm = buttonName => {
    setDeleteConfirmOpen(false)
    if (buttonName === 'ok') {
      selectedEventIds.forEach(eventId => {
        dispatch(deleteEvent(eventId))
      })
      dispatch(filterEvents())
      setSelectedEventIds([])
      setDeleteSuccessOpen(true)
    }
  }

  const handleDeleteSuccessClose = () => {
    setDeleteSuccessOpen(false)
  }

  // 이벤트 클릭 핸들러
  const handleEventClick = (event, e) => {
    // 체크박스 클릭 시에는 이벤트 전파를 막고 체크박스만 토글
    if (e && (e.target.type === 'checkbox' || e.target.closest('input[type="checkbox"]'))) {
      return
    }

    const eventDate = new Date(event.start)
    eventDate.setHours(0, 0, 0, 0)
    dispatch(selectedDate(eventDate))
    dispatch(selectedEvent(event))
    handleAddEventSidebarToggle()
  }

  // 체크박스 선택 핸들러 (날짜별 전체 선택/해제)
  const handleDateCheckboxChange = dateKey => {
    const allSelected = groupedEvents[dateKey].every(event => selectedEventIds.includes(event.id))
    if (allSelected) {
      // 모두 선택되어 있으면 모두 해제
      setSelectedEventIds(prev => prev.filter(id => !groupedEvents[dateKey].some(event => event.id === id)))
    } else {
      // 하나라도 선택 안 되어 있으면 모두 선택 (오늘 이후 날짜만)
      const newIds = groupedEvents[dateKey]
        .filter(event => !selectedEventIds.includes(event.id) && !isPastDate(dateKey))
        .map(event => event.id)
      setSelectedEventIds(prev => [...prev, ...newIds])
    }
  }

  // 저장 핸들러 (향후 API 연동 시 사용)
  const handleSave = () => {
    // TODO: API 호출
    console.log('저장')
  }

  return {
    // 상태
    currentMonth,
    selectedEventIds,
    deleteConfirmOpen,
    deleteSuccessOpen,
    monthlyEvents,
    groupedEvents,
    sortedDates,

    // 핸들러
    handlePrevMonth,
    handleNextMonth,
    handleDeleteSelected,
    handleDeleteConfirm,
    handleDeleteSuccessClose,
    handleEventClick,
    handleDateCheckboxChange,
    handleSave
  }
}
