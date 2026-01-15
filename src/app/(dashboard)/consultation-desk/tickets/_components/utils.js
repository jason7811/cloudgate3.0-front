/**
 * 날짜와 시간을 분리하여 반환
 */
export const formatDateTime = (dateTimeString) => {
  if (!dateTimeString) return null
  const [date, time] = dateTimeString.split(' ')
  return { date, time }
}

/**
 * 초기 날짜 범위 설정 (최근 30일)
 */
export const getInitialDateRange = () => {
  const endDate = new Date()
  endDate.setHours(23, 59, 59, 999)
  
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - 30)
  startDate.setHours(0, 0, 0, 0)
  
  return { startDate, endDate }
}

/**
 * 리스트에서 ID로 항목 찾기
 */
export const findItemById = (list, id) => {
  return list.find(item => item.id === id)
}
