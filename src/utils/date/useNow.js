import { useEffect, useState } from 'react'
import dayjs from 'dayjs'

/**
 * @typedef {'RECENT' | 'WARNING' | 'DANGER'} TimeRange
 */
//* 현재 시점 기준으로 시간 범위 반환
export function getTimeRange(uploadTime, now = dayjs()) {
  if (!uploadTime) return 'RECENT'

  const uploaded = dayjs(uploadTime)
  if (!uploaded.isValid()) return 'RECENT'

  const diffSec = now.diff(uploaded, 'second')

  if (diffSec < 300) return 'RECENT' // < 5분
  if (diffSec < 600) return 'WARNING' // < 10분
  return 'DANGER'
}

/**
 * @param {string} uploadTime
 * @param {import('dayjs').Dayjs} [now]
 * @returns {number | null} ms
 */
//* 다음 경계 (5분 or 10분)까지 남은 시간 반환
export function getNextBoundaryDelay(uploadTime, now = dayjs()) {
  if (!uploadTime) return null

  const uploaded = dayjs(uploadTime)
  if (!uploaded.isValid()) return null

  const diffSec = now.diff(uploaded, 'second')

  if (diffSec < 300) {
    // 다음 경계: 5분
    return Math.max(0, (300 - diffSec) * 1000)
  }

  if (diffSec < 600) {
    // 다음 경계: 10분
    return Math.max(0, (600 - diffSec) * 1000)
  }

  // 10분 이상이면 더 이상 갱신 필요 없음
  return null
}

/**
 * 5분/10분 경계에서만 갱신되도록 setTimeout 사용
 * @param {string} uploadTime
 * @returns {TimeRange}
 */
//* getNextBoundaryDelay로 다음 경계까지 timeout 설정
export function useTimeRange(uploadTime) {
  const [range, setRange] = useState(() => getTimeRange(uploadTime))

  // uploadTime이 바뀌면 즉시 재계산
  useEffect(() => {
    setRange(getTimeRange(uploadTime))
  }, [uploadTime])

  // 다음 경계(5분/10분)까지의 딜레이를 계산해서 정확히 그 시점에만 갱신
  useEffect(() => {
    const delay = getNextBoundaryDelay(uploadTime)
    if (delay === null) return

    const id = setTimeout(() => {
      setRange(getTimeRange(uploadTime))
    }, delay)

    return () => clearTimeout(id)
  }, [uploadTime, range])

  return range
}
