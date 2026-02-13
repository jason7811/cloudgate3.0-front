import { subMonths } from 'date-fns'

/**
 * preset(일수 또는 '1m')에 따른 오늘 기준 날짜 범위 반환
 * @param {number | '1m'} [preset='1m']
 *  - number: 오늘 기준 과거 일수 (0: 오늘만, 7: 최근 7일, 30: 최근 30일 등)
 *  - '1m': 달력 기준 1개월 (30일 고정 X)
 * @returns {{ startDate: Date, endDate: Date }}
 */
export function getDateRangeFromPreset(preset = '1m') {
  const endDate = new Date()
  endDate.setHours(23, 59, 59, 999)

  let startDate

  if (preset === '1m') {
    startDate = subMonths(endDate, 1)
    startDate.setHours(0, 0, 0, 0)
  } else {
    const days = Number(preset)
    startDate = new Date(endDate)
    if (days === 0) {
      startDate.setHours(0, 0, 0, 0)
    } else {
      startDate.setDate(startDate.getDate() - days)
      startDate.setHours(0, 0, 0, 0)
    }
  }

  return { startDate, endDate }
}
