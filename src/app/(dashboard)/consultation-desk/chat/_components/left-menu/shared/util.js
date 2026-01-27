/**
 * 날짜 포맷팅 함수
 * @param {Date} date - 포맷팅할 날짜
 * @returns {string} YYYY-MM-DD 형식의 문자열
 */
export const formatDate = date => {
  if (!date) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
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
 * @param {string} searchFilter - 검색 필터 타입 ('userKey', 'name', 'content', 'counselor', 'contact')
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
      case 'counselor':
        const agentName = chat.afterAgent?.name || chat.agent?.name || ''
        return agentName.toLowerCase().includes(searchTermLower)
      case 'contact':
        return chat.customer?.phoneNumber?.includes(searchTerm) || false
      default:
        return true
    }
  })
}

/**
 * 날짜 범위 필터링 함수
 * @param {Array} chatList - 채팅 리스트
 * @param {Date} startDate - 시작 날짜
 * @param {Date} endDate - 종료 날짜
 * @returns {Array} 필터링된 채팅 리스트
 */
export const filterByDateRange = (chatList, startDate, endDate) => {
  if (!startDate || !endDate) {
    return chatList
  }

  // 시작 날짜의 시작 시간 (00:00:00)
  const startDateTime = new Date(startDate)
  startDateTime.setHours(0, 0, 0, 0)

  // 종료 날짜의 끝 시간 (23:59:59)
  const endDateTime = new Date(endDate)
  endDateTime.setHours(23, 59, 59, 999)

  return chatList.filter(chat => {
    // createDate 또는 requestTime을 기준으로 필터링
    const chatDateStr = chat.createDate || chat.requestTime
    if (!chatDateStr) {
      return false
    }

    // 문자열 날짜를 Date 객체로 변환
    let chatDate
    if (typeof chatDateStr === 'string') {
      // 'YYYY-MM-DD HH:mm:ss' 형식을 파싱
      chatDate = new Date(chatDateStr.replace(' ', 'T'))
    } else {
      chatDate = new Date(chatDateStr)
    }

    // 날짜가 유효한지 확인
    if (isNaN(chatDate.getTime())) {
      return false
    }

    // 날짜 범위 내에 있는지 확인 (날짜만 비교, 시간은 무시)
    const chatDateOnly = new Date(chatDate.getFullYear(), chatDate.getMonth(), chatDate.getDate())
    const startDateOnly = new Date(startDateTime.getFullYear(), startDateTime.getMonth(), startDateTime.getDate())
    const endDateOnly = new Date(endDateTime.getFullYear(), endDateTime.getMonth(), endDateTime.getDate())

    return chatDateOnly >= startDateOnly && chatDateOnly <= endDateOnly
  })
}

/**
 * 필터 메뉴 필터링 함수
 * @param {Array} chatList - 채팅 리스트
 * @param {Array<string>} filterValues - 선택된 필터 ID 배열
 * @param {Array} filterMenuOptions - 필터 메뉴 옵션 배열
 * @returns {Array} 필터링된 채팅 리스트
 */
export const filterByStatusFilter = (chatList, filterValues, filterMenuOptions) => {
  // 필터가 없거나 전체 해제된 경우 빈 배열 반환
  if (!filterValues || filterValues.length === 0) {
    return []
  }

  // 전체 선택된 경우 모든 데이터 반환
  if (filterValues.length === filterMenuOptions.length) {
    return chatList
  }

  // 필터 id를 실제 상태 값으로 매핑
  const statusMap = {
    waiting: 'WAITING',
    assign: 'ASSIGN',
    active: 'ACTIVE',
    hold: 'HOLD',
    summary_waiting: 'SUMMARY_WAITING',
    completed: 'COMPLETED',
    take_over_room: 'TAKE_OVER_ROOM'
  }

  // 선택된 필터에 해당하는 상태 값들
  const selectedStatuses = filterValues
    .map(filterId => statusMap[filterId])
    .filter(status => status !== null && status !== undefined)

  // 선택된 상태에 해당하는 채팅만 필터링
  return chatList.filter(chat => selectedStatuses.includes(chat.status))
}

/**
 * 브랜드 필터링 함수
 * @param {Array} chatList - 채팅 리스트
 * @param {Array<string>} brandIds - 선택된 브랜드 ID 배열 (문자열)
 * @returns {Array} 필터링된 채팅 리스트
 */
export const filterByBrand = (chatList, brandIds) => {
  // 브랜드 ID가 없거나 빈 배열인 경우 빈 배열 반환 (아무것도 표시하지 않음)
  if (!brandIds || brandIds.length === 0) {
    return []
  }

  // 선택된 브랜드 ID에 해당하는 채팅만 필터링
  return chatList.filter(chat => {
    const chatBrandId = chat.brand?.brandId
    if (!chatBrandId) {
      return false
    }
    // 문자열로 변환하여 비교
    return brandIds.includes(String(chatBrandId))
  })
}

/**
 * 상태별 카운트 계산
 * @param {Array} chatList - 채팅 리스트
 * @returns {Object} 상태별 카운트 객체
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
    if (status && counts.hasOwnProperty(status)) {
      counts[status]++
    }
  })

  return counts
}

/**
 * 상태별 새 메시지 개수 계산
 * @param {Array} chatList - 채팅 리스트
 * @returns {Object} 상태별 새 메시지 개수 객체
 */
export const calculateNewMessageCounts = chatList => {
  const counts = {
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
    const hasNewMessage = Boolean(chat.newMessage)

    if (status && counts.hasOwnProperty(status) && hasNewMessage) {
      counts[status]++
    }
  })

  return counts
}
