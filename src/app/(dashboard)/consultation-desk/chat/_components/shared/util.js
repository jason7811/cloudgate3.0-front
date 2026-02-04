/**
 * API 메시지 content(JSON 문자열 또는 객체) → 표시용 텍스트
 * @param {string|object} raw - '{"text":"..."}' 또는 { text: "..." }
 * @returns {string}
 */
export const toDisplayMessage = raw => {
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw)
      if (typeof parsed === 'object' && parsed !== null && 'text' in parsed) return String(parsed.text)
    } catch {
      // ignore
    }
    return raw
  }
  if (typeof raw === 'object' && raw !== null && 'text' in raw) return String(raw.text)
  return String(raw ?? '')
}

/**
 * 메시지 content 문자열 파싱 → { text }
 * @param {string} contentStr
 * @returns {{ text: string }}
 */
export const parseMessageContent = contentStr => {
  try {
    const parsed = JSON.parse(contentStr)
    if (typeof parsed === 'object' && parsed !== null && 'text' in parsed) return { text: String(parsed.text) }
    return { text: String(contentStr) }
  } catch {
    return { text: String(contentStr ?? '') }
  }
}

/**
 * 평점 기반 알림 여부/색상 (ChatCard, InputChatCard 공통)
 * @param {number|null|undefined} ratingAverage
 * @returns {{ hasAlert: boolean, alertColor?: 'error'|'warning' }}
 */
export const getRatingAlert = ratingAverage => {
  const num = ratingAverage !== undefined && ratingAverage !== null ? Number(ratingAverage) : null
  const valid = num !== null && !isNaN(num)
  if (!valid) return { hasAlert: false, alertColor: undefined }
  if (num === 0) return { hasAlert: true, alertColor: 'error' }
  if (num === 1 || num === 2) return { hasAlert: true, alertColor: 'warning' }
  return { hasAlert: false, alertColor: undefined }
}

/**
 * 날짜를 yyyy년 mm월 dd일 형식으로 변환
 * @param {string} [date] - yyyy-mm-dd 형식의 날짜
 * @returns {string} yyyy년 mm월 dd일 형식의 날짜 문자열
 */
export const formatDate = date => {
  if (!date) return ''

  // yyyy-mm-dd 형식 파싱
  const parts = date.split('-')
  if (parts.length !== 3) return date

  const year = parts[0]
  const month = parts[1]
  const day = parts[2]

  // 앞의 0 제거 (예: 01 -> 1)
  const monthNum = parseInt(month, 10)
  const dayNum = parseInt(day, 10)
  return `${year}년 ${monthNum}월 ${dayNum}일`
}

export const getChannelIcon = channelName => {
  switch (channelName) {
    case 'WEB_CHAT':
      return '/images/icon/webchat_icon.svg'
    case 'KAKAO_COUNSEL':
    case 'KAKAO_TALK':
      return '/images/icon/kakao_counsel_icon.svg'
    case 'KAKAO_ALARM':
      return '/images/icon/kakao_alarm_icon.svg'
    case 'NAVER_TALK':
    case 'NAVER':
      return '/images/icon/naver_talk_icon.svg'
    case 'EMAIL':
      return '/images/icon/email_icon.svg'
    default:
      return '/images/icon/message_icon.svg' // 기본 아이콘
  }
}

// ---- 날짜/필터 유틸 (LeftMenu 등 공통) ----

/**
 * Date 객체를 YYYY-MM-DD 문자열로 변환
 * @param {Date} date - 포맷팅할 날짜
 * @returns {string} YYYY-MM-DD 형식의 문자열
 */
export const formatDateToYYYYMMDD = date => {
  if (!date) return ''
  const d = date instanceof Date ? date : new Date(date)
  if (isNaN(d.getTime())) return ''
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * 기본 날짜 범위 반환 (오늘부터 1개월 전까지)
 * @returns {{start: Date, end: Date}}
 */
export const getDefaultDateRange = () => {
  const today = new Date()
  const oneMonthAgo = new Date()
  oneMonthAgo.setMonth(today.getMonth() - 1)
  return {
    start: oneMonthAgo,
    end: today
  }
}

/**
 * 검색 실행 함수
 * @param {Array} chatList - 채팅 리스트
 * @param {string} searchFilter - 검색 필터 타입
 * @param {string} searchTerm - 검색어
 * @returns {Array} 필터링된 채팅 리스트
 */
export const performSearch = (chatList, searchFilter, searchTerm) => {
  if (!searchTerm || searchTerm.trim() === '') {
    return chatList
  }
  const searchTermLower = searchTerm.toLowerCase().trim()
  return chatList.filter(chat => {
    switch (searchFilter) {
      case 'userKey':
        return chat.customer?.userKey?.toLowerCase().includes(searchTermLower) || false
      case 'name':
        return chat.customer?.name?.toLowerCase().includes(searchTermLower) || false
      case 'content':
        return chat.lastMessageInfo?.content?.toLowerCase().includes(searchTermLower) || false
      case 'counselor': {
        const agentName = chat.afterAgent?.name || chat.agent?.name || ''
        return agentName.toLowerCase().includes(searchTermLower)
      }
      case 'contact':
        return chat.customer?.phoneNumber?.includes(searchTerm) || false
      default:
        return true
    }
  })
}

/**
 * 날짜 범위 필터링 함수
 */
export const filterByDateRange = (chatList, startDate, endDate) => {
  if (!startDate || !endDate) return chatList
  const startDateTime = new Date(startDate)
  startDateTime.setHours(0, 0, 0, 0)
  const endDateTime = new Date(endDate)
  endDateTime.setHours(23, 59, 59, 999)
  return chatList.filter(chat => {
    const chatDateStr = chat.createDate || chat.requestTime
    if (!chatDateStr) return false
    let chatDate = typeof chatDateStr === 'string' ? new Date(chatDateStr.replace(' ', 'T')) : new Date(chatDateStr)
    if (isNaN(chatDate.getTime())) return false
    const chatDateOnly = new Date(chatDate.getFullYear(), chatDate.getMonth(), chatDate.getDate())
    const startDateOnly = new Date(startDateTime.getFullYear(), startDateTime.getMonth(), startDateTime.getDate())
    const endDateOnly = new Date(endDateTime.getFullYear(), endDateTime.getMonth(), endDateTime.getDate())
    return chatDateOnly >= startDateOnly && chatDateOnly <= endDateOnly
  })
}

/**
 * 필터 메뉴 필터링 함수 (FILTER_ID_TO_STATUS 사용)
 */
export const filterByStatusFilter = (chatList, filterValues, filterMenuOptions, filterIdToStatus) => {
  if (!filterValues || filterValues.length === 0) return []
  if (filterValues.length === filterMenuOptions.length) return chatList
  const map = filterIdToStatus || {}
  const selectedStatuses = filterValues.map(filterId => map[filterId]).filter(status => status != null)
  return chatList.filter(chat => selectedStatuses.includes(chat.status))
}

/**
 * 브랜드 필터링 함수
 */
export const filterByBrand = (chatList, brandIds) => {
  if (!brandIds || brandIds.length === 0) return []
  return chatList.filter(chat => {
    const chatBrandId = chat.brand?.brandId
    if (!chatBrandId) return false
    return brandIds.includes(String(chatBrandId))
  })
}

/**
 * 상태별 카운트 계산
 */
export const calculateStatusCounts = chatList => {
  const counts = {
    all: chatList.length,
    ASSIGN: 0,
    ACTIVE: 0,
    HOLD: 0,
    SUMMARY_WAITING: 0,
    COMPLETED: 0,
    TAKE_OVER_ROOM: 0,
    WAITING: 0
  }
  chatList.forEach(chat => {
    const status = chat.status
    if (status && Object.prototype.hasOwnProperty.call(counts, status)) {
      counts[status]++
    }
  })
  return counts
}
