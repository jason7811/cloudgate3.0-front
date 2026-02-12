/**
 * 날짜와 시간을 분리하여 반환
 */
export const formatDateTime = dateTimeString => {
  if (!dateTimeString) return null
  const [date, time] = dateTimeString.split(' ')

  return { date, time }
}

import { getDateRangeFromPreset } from '@/utils/date/getDateRangeFromPreset'

/** 초기 날짜 범위 설정. 공통 로직은 @/utils/date/getDateRangeFromPreset 사용 */
export const getInitialDateRange = getDateRangeFromPreset

/**
 * 리스트에서 ID로 항목 찾기
 */
export const findItemById = (list, id) => {
  return list.find(item => item.id === id)
}
