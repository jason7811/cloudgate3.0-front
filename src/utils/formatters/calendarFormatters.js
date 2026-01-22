/**
 * 날짜 문자열을 YYYY-MM-DD 형식으로 포맷팅
 * @param {string} dateString - 날짜 문자열 (ISO 형식 또는 YYYY-MM-DD)
 * @returns {string} 포맷팅된 날짜 문자열
 */
export const formatDate = dateString => {
  if (dateString.includes('T')) {
    const date = new Date(dateString)
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const day = date.getDate()

    return `${year}-${month}-${day}`
  }

  return dateString
}

/**
 * 날짜 문자열에서 요일을 반환
 * @param {string} dateString - YYYY-MM-DD 형식의 날짜 문자열
 * @returns {string} 요일 (일요일, 월요일, ...)
 */
export const getWeekday = dateString => {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const weekdays = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일']

  return weekdays[date.getDay()]
}

/**
 * Date 객체를 년-월 형식으로 포맷팅
 * @param {Date} date - Date 객체
 * @returns {string} YYYY - M 형식의 문자열
 */
export const formatMonthYear = date => {
  return `${date.getFullYear()} - ${date.getMonth() + 1}`
}

/**
 * 시간 문자열 포맷팅 (현재는 그대로 반환, 필요시 확장 가능)
 * @param {string} timeString - 시간 문자열
 * @returns {string} 포맷팅된 시간 문자열
 */
export const formatTime = timeString => {
  if (!timeString) return ''

  return timeString
}

/**
 * 오늘 이전 날짜인지 확인
 * @param {string} dateString - YYYY-MM-DD 형식의 날짜 문자열
 * @returns {boolean} 오늘 이전 날짜면 true
 */
export const isPastDate = dateString => {
  const today = new Date()

  today.setHours(0, 0, 0, 0)
  const [year, month, day] = dateString.split('-').map(Number)
  const eventDate = new Date(year, month - 1, day)

  eventDate.setHours(0, 0, 0, 0)

  return eventDate < today
}

/**
 * 이벤트를 날짜별로 그룹화
 * @param {Array} events - 이벤트 배열
 * @returns {Object} 날짜를 키로 하는 그룹화된 이벤트 객체
 */
export const groupEventsByDate = events => {
  const grouped = {}

  events.forEach(event => {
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
}

/**
 * 현재 월의 이벤트만 필터링
 * @param {Array} events - 전체 이벤트 배열
 * @param {Date} currentMonth - 현재 월 Date 객체
 * @returns {Array} 현재 월의 이벤트 배열
 */
export const filterEventsByMonth = (events, currentMonth) => {
  return events.filter(event => {
    const eventDate = new Date(event.start)

    return eventDate.getFullYear() === currentMonth.getFullYear() && eventDate.getMonth() === currentMonth.getMonth()
  })
}

/**
 * 날짜 키 배열을 정렬
 * @param {Object} groupedEvents - 그룹화된 이벤트 객체
 * @returns {Array} 정렬된 날짜 키 배열
 */
export const sortDateKeys = groupedEvents => {
  return Object.keys(groupedEvents).sort()
}
