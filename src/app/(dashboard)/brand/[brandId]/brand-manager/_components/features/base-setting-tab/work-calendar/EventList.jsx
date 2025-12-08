'use client'

// React Imports
import { useState, useMemo } from 'react'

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
import AlertTwc from '@components/AlertTwc/AlertTwc'
import NoContentCard from '@components/NoContentCard/NoContentCard'
// Third-party Imports
import { useSelector, useDispatch } from 'react-redux'

// Slice Imports
import { selectedEvent, selectedDate, setCurrentMonth, deleteEvent, filterEvents } from '@store/calendar'

const EventList = ({ handleAddEventSidebarToggle }) => {
  const theme = useTheme()
  const dispatch = useDispatch()
  const calendarStore = useSelector(state => state.calendarReducer)
  const currentMonth = calendarStore.currentMonth || new Date()
  const [selectedEventIds, setSelectedEventIds] = useState([])
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [deleteSuccessOpen, setDeleteSuccessOpen] = useState(false)
  // 현재 월의 일정 필터링
  const monthlyEvents = useMemo(() => {
    return calendarStore.filteredEvents.filter(event => {
      const eventDate = new Date(event.start)
      return eventDate.getFullYear() === currentMonth.getFullYear() && eventDate.getMonth() === currentMonth.getMonth()
    })
  }, [calendarStore.filteredEvents, currentMonth])

  // 날짜별로 그룹화
  const groupedEvents = useMemo(() => {
    const grouped = {}
    monthlyEvents.forEach(event => {
      const eventDate = new Date(event.start)
      eventDate.setHours(0, 0, 0, 0)
      const year = eventDate.getFullYear()
      const month = String(eventDate.getMonth() + 1).padStart(2, '0')
      const day = String(eventDate.getDate()).padStart(2, '0')
      const dateKey = `${year}-${month}-${day}`
      if (!grouped[dateKey]) {
        grouped[dateKey] = []
      }
      grouped[dateKey].push(event)
    })
    return grouped
  }, [monthlyEvents])

  // 날짜순으로 정렬
  const sortedDates = useMemo(() => {
    return Object.keys(groupedEvents).sort()
  }, [groupedEvents])

  const handlePrevMonth = () => {
    const newMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    dispatch(setCurrentMonth(newMonth))
    setSelectedEventIds([])
  }

  const handleNextMonth = () => {
    const newMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    dispatch(setCurrentMonth(newMonth))
    setSelectedEventIds([])
  }

  const handleToggleEvent = (eventId, event) => {
    setSelectedEventIds(prev => {
      if (prev.includes(eventId)) {
        return prev.filter(id => id !== eventId)
      } else {
        return [...prev, eventId]
      }
    })
  }

  const handleDeleteSelected = () => {
    if (selectedEventIds.length === 0) return
    setDeleteConfirmOpen(true)
  }

  const handleDeleteConfirm = buttonName => {
    setDeleteConfirmOpen(false)
    if (buttonName === 'ok') {
      // 삭제 실행
      selectedEventIds.forEach(eventId => {
        dispatch(deleteEvent(eventId))
      })
      dispatch(filterEvents())
      setSelectedEventIds([])
      // 삭제 성공 메시지 표시
      setDeleteSuccessOpen(true)
    }
  }

  const handleDeleteSuccessClose = () => {
    setDeleteSuccessOpen(false)
  }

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

  const formatDate = dateString => {
    // dateString이 이미 YYYY-MM-DD 형식이므로 그대로 반환
    // 또는 Date 객체로 파싱 후 로컬 시간대로 변환
    if (dateString.includes('T')) {
      const date = new Date(dateString)
      const year = date.getFullYear()
      const month = date.getMonth() + 1
      const day = date.getDate()
      return `${year}-${month}-${day}`
    }
    return dateString
  }

  const getWeekday = dateString => {
    // YYYY-MM-DD 형식의 문자열을 로컬 시간대로 파싱
    const [year, month, day] = dateString.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    const weekdays = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일']
    return weekdays[date.getDay()]
  }

  const formatMonthYear = date => {
    return `${date.getFullYear()} - ${date.getMonth() + 1}`
  }

  const formatTime = timeString => {
    if (!timeString) return ''
    return timeString
  }

  // 오늘 이전 날짜인지 확인하는 함수
  const isPastDate = dateString => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    // YYYY-MM-DD 형식의 문자열을 로컬 시간대로 파싱
    const [year, month, day] = dateString.split('-').map(Number)
    const eventDate = new Date(year, month - 1, day)
    eventDate.setHours(0, 0, 0, 0)
    return eventDate < today
  }

  const renderEventContent = event => {
    const isWorkDay = event.extendedProps?.calendar === '근무일'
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
              event.extendedProps?.calendar === '근무일' ? theme.palette.info.main : theme.palette.success.main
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
          <NoContentCard message='등록된 일정이 없습니다.' sx={{ boxShadow: 'none' }} />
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
                      onChange={() => {
                        const allSelected = groupedEvents[dateKey].every(event => selectedEventIds.includes(event.id))
                        if (allSelected) {
                          // 모두 선택되어 있으면 모두 해제
                          setSelectedEventIds(prev =>
                            prev.filter(id => !groupedEvents[dateKey].some(event => event.id === id))
                          )
                        } else {
                          // 하나라도 선택 안 되어 있으면 모두 선택 (오늘 이후 날짜만)
                          const newIds = groupedEvents[dateKey]
                            .filter(event => !selectedEventIds.includes(event.id) && !isPastDate(dateKey))
                            .map(event => event.id)
                          setSelectedEventIds(prev => [...prev, ...newIds])
                        }
                      }}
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
          gap: 4,
          borderTop: `1px solid ${theme.palette.divider}`,
          flexShrink: 0
        }}
      >
        <Button variant='contained' color='primary'>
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
