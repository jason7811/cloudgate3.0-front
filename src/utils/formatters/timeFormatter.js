/**
 * 시간 옵션 생성 함수
 * @param {Object} options - 옵션 객체
 * @param {number} options.interval - 분 단위 간격 (기본값: 5)
 * @param {number} options.startHour - 시작 시간 (기본값: 0)
 * @param {number} options.endHour - 종료 시간 (기본값: 24)
 * @returns {Array} 시간 옵션 배열 [{ value: string, label: string }]
 */
export const generateTimeOptions = ({ interval = 5, startHour = 0, endHour = 24 } = {}) => {
  const options = []

  for (let hour = startHour; hour < endHour; hour++) {
    for (let minute = 0; minute < 60; minute += interval) {
      const timeString = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`

      options.push({ value: timeString, label: timeString })
    }
  }

  return options
}
