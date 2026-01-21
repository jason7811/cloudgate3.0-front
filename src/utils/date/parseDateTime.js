/**
 * 문자열/값을 Date로 안전하게 변환합니다.
 *
 * 지원 예:
 * - '2025-06-19 13:53:29' (공백 구분)
 * - '2025-06-19T13:53:29' (ISO 일부)
 * - Date 인스턴스
 *
 * @param {unknown} value
 * @returns {Date|null}
 */
export function parseDateTime(value) {
  if (!value) return null

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value
  }

  if (typeof value === 'number') {
    const d = new Date(value)

    return Number.isNaN(d.getTime()) ? null : d
  }

  if (typeof value === 'string') {
    const normalized = value.trim().replace(' ', 'T')
    const d = new Date(normalized)

    return Number.isNaN(d.getTime()) ? null : d
  }

  return null
}
