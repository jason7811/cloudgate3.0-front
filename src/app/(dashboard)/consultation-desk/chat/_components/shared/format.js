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
