// Third-party Imports
import { createSlice } from '@reduxjs/toolkit'

// Data Imports
import { events } from '@/components/utils/Calendar/data'

// 데이터를 FullCalendar 형식으로 변환하는 함수
const convertToFullCalendarFormat = eventData => {
  const eventDate = new Date(eventData.date)

  eventDate.setHours(0, 0, 0, 0)

  const calendarType = eventData.workType === '근무' ? '근무일' : '휴무일'

  const fullCalendarEvent = {
    id: eventData.id,
    url: '',
    title: calendarType,
    start: eventDate,
    end: eventDate,
    allDay: true,
    extendedProps: {
      calendar: calendarType,
      content: eventData.content
    }
  }

  // 근무일인 경우에만 시간 추가
  if (eventData.workType === '근무' && eventData.starttime && eventData.endtime) {
    fullCalendarEvent.extendedProps.startTime = eventData.starttime
    fullCalendarEvent.extendedProps.endTime = eventData.endtime
  }

  return fullCalendarEvent
}

// 초기 데이터를 FullCalendar 형식으로 변환
const convertedEvents = events.map(convertToFullCalendarFormat)

const initialState = {
  events: [],
  filteredEvents: [],
  selectedEvent: null,
  selectedDate: null,
  selectedCalendars: ['전체', '근무일', '휴무일'],
  currentMonth: new Date()
}

const filterEventsUsingCheckbox = (events, selectedCalendars) => {
  // "전체"가 선택되어 있으면 모든 이벤트 반환
  if (selectedCalendars.includes('전체')) {
    return events
  }

  // 선택된 캘린더 타입에 맞는 이벤트만 필터링
  return events.filter(event => selectedCalendars.includes(event.extendedProps?.calendar))
}

export const calendarSlice = createSlice({
  name: 'calendar',
  initialState: initialState,
  reducers: {
    filterEvents: state => {
      state.filteredEvents = filterEventsUsingCheckbox(state.events, state.selectedCalendars)
    },
    addEvent: (state, action) => {
      // payload는 이미 FullCalendar 형식
      state.events.push(action.payload)
      state.filteredEvents = filterEventsUsingCheckbox(state.events, state.selectedCalendars)
    },
    updateEvent: (state, action) => {
      const index = state.events.findIndex(event => event.id === action.payload.id)

      if (index !== -1) {
        state.events[index] = action.payload
      }

      state.filteredEvents = filterEventsUsingCheckbox(state.events, state.selectedCalendars)
    },
    deleteEvent: (state, action) => {
      state.events = state.events.filter(event => event.id !== action.payload)
      state.filteredEvents = filterEventsUsingCheckbox(state.events, state.selectedCalendars)
    },
    selectedEvent: (state, action) => {
      state.selectedEvent = action.payload
    },
    selectedDate: (state, action) => {
      state.selectedDate = action.payload
    },
    setCurrentMonth: (state, action) => {
      state.currentMonth = action.payload
    },
    filterCalendarLabel: (state, action) => {
      const label = action.payload

      // "전체"를 선택/해제하는 경우
      if (label === '전체') {
        if (state.selectedCalendars.includes('전체')) {
          // 전체 해제 시 모든 필터 해제
          state.selectedCalendars = []
        } else {
          // 전체 선택 시 모든 필터 선택
          state.selectedCalendars = ['전체', '근무일', '휴무일']
        }
      } else {
        // 근무일/휴무일 선택/해제
        const index = state.selectedCalendars.indexOf(label)

        if (index !== -1) {
          state.selectedCalendars.splice(index, 1)

          // "전체"가 선택되어 있으면 제거
          const allIndex = state.selectedCalendars.indexOf('전체')

          if (allIndex !== -1) {
            state.selectedCalendars.splice(allIndex, 1)
          }
        } else {
          state.selectedCalendars.push(label)

          // 모든 필터가 선택되면 "전체"도 추가
          if (state.selectedCalendars.includes('근무일') && state.selectedCalendars.includes('휴무일')) {
            state.selectedCalendars.push('전체')
          }
        }
      }

      state.filteredEvents = filterEventsUsingCheckbox(state.events, state.selectedCalendars)
    },
    filterAllCalendarLabels: (state, action) => {
      state.selectedCalendars = action.payload ? ['전체', '근무일', '휴무일'] : []
      state.filteredEvents = filterEventsUsingCheckbox(state.events, state.selectedCalendars)
    },
    setEventsFromApi: (state, action) => {
      const convertedEvents = action.payload.map(convertToFullCalendarFormat)

      state.events = convertedEvents
      state.filteredEvents = filterEventsUsingCheckbox(convertedEvents, state.selectedCalendars)
    }
  }
})

export const {
  filterEvents,
  addEvent,
  updateEvent,
  deleteEvent,
  selectedEvent,
  selectedDate,
  setCurrentMonth,
  filterCalendarLabel,
  filterAllCalendarLabels,
  setEventsFromApi
} = calendarSlice.actions
export default calendarSlice.reducer
