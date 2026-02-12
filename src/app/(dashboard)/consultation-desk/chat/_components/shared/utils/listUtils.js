/**
 * 목록·날짜·검색·필터 유틸 (LeftMenu 등)
 * - 날짜: formatDate, formatDateToYYYYMMDD, getDefaultDateRange
 * - 검색/필터: performSearch, filterByDateRange, filterByStatusFilter, filterByBrand, calculateStatusCounts
 * - getRoomId: 채팅방 ID 추출 공통 함수
 */

/**
 * 채팅방 객체에서 ID 추출 (중복 제거용 공통 함수)
 */
export function getRoomId(room) {
  return room?.chatRoomId ?? room?.id ?? room?.chatRoom?.chatRoomId ?? room?.chatRoom?.id
}

export function formatDate(date) {
  if (!date) return ''
  const parts = date.split('-')
  if (parts.length !== 3) return date
  const year = parts[0]
  const month = parseInt(parts[1], 10)
  const day = parseInt(parts[2], 10)
  return `${year}년 ${month}월 ${day}일`
}

export function formatDateToYYYYMMDD(date) {
  if (!date) return ''
  const d = date instanceof Date ? date : new Date(date)
  if (isNaN(d.getTime())) return ''
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getDefaultDateRange() {
  const today = new Date()
  const oneMonthAgo = new Date()
  oneMonthAgo.setMonth(today.getMonth() - 1)
  return { start: oneMonthAgo, end: today }
}

export function performSearch(chatList, searchFilter, searchTerm) {
  if (!searchTerm || searchTerm.trim() === '') return chatList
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

export function filterByDateRange(chatList, startDate, endDate) {
  if (!startDate || !endDate) return chatList
  const startDateTime = new Date(startDate)
  startDateTime.setHours(0, 0, 0, 0)
  const endDateTime = new Date(endDate)
  endDateTime.setHours(23, 59, 59, 999)
  return chatList.filter(chat => {
    const chatDateStr = chat.createDate || chat.requestTime
    if (!chatDateStr) return false
    const chatDate = typeof chatDateStr === 'string' ? new Date(chatDateStr.replace(' ', 'T')) : new Date(chatDateStr)
    if (isNaN(chatDate.getTime())) return false
    const chatDateOnly = new Date(chatDate.getFullYear(), chatDate.getMonth(), chatDate.getDate())
    const startDateOnly = new Date(startDateTime.getFullYear(), startDateTime.getMonth(), startDateTime.getDate())
    const endDateOnly = new Date(endDateTime.getFullYear(), endDateTime.getMonth(), endDateTime.getDate())
    return chatDateOnly >= startDateOnly && chatDateOnly <= endDateOnly
  })
}

export function filterByStatusFilter(chatList, filterValues, filterMenuOptions, filterIdToStatus) {
  if (!filterValues || filterValues.length === 0) return []
  if (filterValues.length === filterMenuOptions.length) return chatList
  const map = filterIdToStatus || {}
  const selectedStatuses = filterValues.map(filterId => map[filterId]).filter(status => status != null)
  return chatList.filter(chat => selectedStatuses.includes(chat.status))
}

export function filterByBrand(chatList, brandIds) {
  if (!brandIds || brandIds.length === 0) return []
  return chatList.filter(chat => {
    const chatBrandId = chat.brand?.brandId
    if (!chatBrandId) return false
    return brandIds.includes(String(chatBrandId))
  })
}

export function calculateStatusCounts(chatList) {
  const counts = {
    all: chatList.length,
    ASSIGN: 0,
    ACTIVE: 0,
    HOLD: 0,
    SUMMARY_WAITING: 0,
    COMPLETED: 0,
    TAKE_OVER_ROOM: 0,
    TRANSFER: 0,
    WAITING: 0
  }
  chatList.forEach(chat => {
    const status = chat.status
    if (status && Object.prototype.hasOwnProperty.call(counts, status)) counts[status]++
  })
  return counts
}
