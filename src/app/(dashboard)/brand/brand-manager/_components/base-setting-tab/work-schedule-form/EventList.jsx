'use client'

// React Imports
import { useState, useMemo } from 'react'

import { useSelector, useDispatch } from 'react-redux'

// MUI Imports
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import Checkbox from '@mui/material/Checkbox'
import Divider from '@mui/material/Divider'
import { useTheme } from '@mui/material/styles'

import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'
import NoContentCard from '@/components/cards/NoContentCard/NoContentCard'

// Redux Imports
import { selectedEvent, selectedDate, setCurrentMonth, deleteEvent, filterEvents } from '@store/calendar'

// Utils Imports
import {
  formatDate,
  getWeekday,
  formatMonthYear,
  formatTime,
  isPastDate,
  filterEventsByMonth,
  groupEventsByDate,
  sortDateKeys
} from '@/utils/formatters'

const CALENDAR_TYPES = {
  WORK_DAY: '근무일',
  OFF_DAY: '휴무일'
}

const EMPTY_EVENTS_MESSAGE = '등록된 일정이 없습니다.'

const EventList = ({ handleAddEventSidebarToggle }) => {
  const theme = useTheme()
  const dispatch = useDispatch()
  const calendarStore = useSelector(state => state.calendarReducer)
  const currentMonth = calendarStore.currentMonth || new Date()

  // useWorkCalendar 로직 통합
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

  // 이벤트 콘텐츠 렌더링
  const renderEventContent = event => {
    const isWorkDay = event.extendedProps?.calendar === CALENDAR_TYPES.WORK_DAY
    const startTime = event.extendedProps?.startTime
    const endTime = event.extendedProps?.endTime
    const content = event.extendedProps?.content || event.title

    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {/* 시간 영역 - 근무일이면 시간 표시, 휴무일이면 공간만 비워둠 */}
        <Box sx={{ minWidth: '160px', display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
          {isWorkDay && startTime && endTime ? (
            <Typography variant='body1' color='text.secondary'>
              {formatTime(startTime)} ~ {formatTime(endTime)}
            </Typography>
          ) : (
            <Box sx={{ minWidth: '160px' }} />
          )}
        </Box>
        {/* 근무타입 Chip */}
        <Box
          sx={{
            width: 8.3,
            height: 8.3,
            borderRadius: '50%',
            backgroundColor:
              event.extendedProps?.calendar === CALENDAR_TYPES.WORK_DAY
                ? theme.palette.info.main
                : theme.palette.success.main
          }}
        />
        {/* Content */}
        {content && (
          <Typography variant='body2' color='text.secondary'>
            {content}
          </Typography>
        )}
      </Box>
    )
  }

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* 월 단위 이동 상단바 */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: 4,
          p: 6,
          borderBottom: `1px solid ${theme.palette.divider}`
        }}
      >
        <div>
          <IconButton onClick={handlePrevMonth} size='small'>
            <i className='tabler-chevron-left' />
          </IconButton>
          <IconButton onClick={handleNextMonth} size='small'>
            <i className='tabler-chevron-right' />
          </IconButton>
        </div>
        <Typography variant='h4'>{formatMonthYear(currentMonth)}</Typography>

        <IconButton
          color='text.secondary'
          size='small'
          onClick={handleDeleteSelected}
          disabled={selectedEventIds.length === 0}
          sx={{ '&:hover': { backgroundColor: 'secondary.lighterOpacity' }, p: 2, borderRadius: '6px', ml: 'auto' }}
        >
          <i className='tabler-trash text-[22px]' />
        </IconButton>
      </Box>

      {/* 일정 리스트 - 스크롤 가능 */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          minHeight: 0,
          ...(sortedDates.length === 0 && {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          })
        }}
      >
        {sortedDates.length === 0 ? (
          <NoContentCard message={EMPTY_EVENTS_MESSAGE} sx={{ boxShadow: 'none' }} />
        ) : (
          <List sx={{ p: 0 }}>
            {sortedDates.map((dateKey, index) => (
              <Box key={dateKey}>
                <ListItem
                  sx={{
                    backgroundColor: 'action.hover',
                    py: 0.5,
                    px: 4,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    ...(index > 0 && { borderTop: `1px solid ${theme.palette.divider}` }),
                    borderBottom: `1px solid ${theme.palette.divider}`
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Checkbox
                      edge='start'
                      checked={groupedEvents[dateKey].every(event => selectedEventIds.includes(event.id))}
                      indeterminate={
                        groupedEvents[dateKey].some(event => selectedEventIds.includes(event.id)) &&
                        !groupedEvents[dateKey].every(event => selectedEventIds.includes(event.id))
                      }
                      disabled={isPastDate(dateKey)}
                      onChange={() => handleDateCheckboxChange(dateKey)}
                      onClick={e => e.stopPropagation()}
                    />
                    <Typography variant='body1' color='text.primary'>
                      {formatDate(dateKey)}
                    </Typography>
                  </Box>
                  <Typography variant='body2' color='text.primary'>
                    {getWeekday(dateKey)}
                  </Typography>
                </ListItem>
                {groupedEvents[dateKey].map((event, eventIndex) => (
                  <Box key={event.id}>
                    <ListItem disablePadding>
                      <ListItemButton
                        onClick={e => handleEventClick(event, e)}
                        sx={{
                          '&:hover': {
                            backgroundColor: 'action.hover'
                          },
                          px: 3,
                          py: 2,
                          display: 'flex',
                          justifyContent: 'flex-start',
                          alignItems: 'center'
                        }}
                      >
                        {renderEventContent(event)}
                      </ListItemButton>
                    </ListItem>
                    {index === sortedDates.length - 1 && eventIndex === groupedEvents[dateKey].length - 1 && (
                      <Divider sx={{ borderColor: theme.palette.divider }} />
                    )}
                  </Box>
                ))}
              </Box>
            ))}
          </List>
        )}
      </Box>

      {/* 저장 버튼 박스 - 하단 고정 */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          p: 6,
          paddingRight: 0,
          borderTop: `1px solid ${theme.palette.divider}`,
          flexShrink: 0
        }}
      >
        <Button variant='contained' color='primary' onClick={handleSave}>
          저장
        </Button>
      </Box>

      {/* 삭제 확인 다이얼로그 */}
      <AlertTwc
        title='휴무/근무일'
        message='정말 삭제하시겠습니까?'
        isOpen={deleteConfirmOpen}
        useCancel={true}
        callbackAlertEvent={handleDeleteConfirm}
      />

      {/* 삭제 성공 메시지 */}
      <AlertTwc message='삭제되었습니다.' isOpen={deleteSuccessOpen} callbackAlertEvent={handleDeleteSuccessClose} />
    </Box>
  )
}

export default EventList
