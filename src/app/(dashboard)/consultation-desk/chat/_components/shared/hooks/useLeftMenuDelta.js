'use client'

import { useEffect, useRef } from 'react'
import { buildAllFromStatus } from '../utils/leftMenuOptimisticUtils'
import { getRoomId } from '../utils/listUtils'

/**
 * 좌측 메뉴 뷰 로직 업데이트 함수 제공
 * - API 호출 없이 목록만 add/remove
 * - ref로 page에 노출
 */
export function useLeftMenuDelta({ setChatListByStatus, setTotalElementsByStatus }) {
  const deltaRef = useRef(null)

  useEffect(() => {
    const addToStatus = (room, status) => {
      const id = getRoomId(room)
      if (id == null) return

      let wasAdded = false
      setChatListByStatus(prev => {
        const list = prev[status] ?? []
        // 이미 해당 상태에 존재하면 추가하지 않음
        if (list.some(c => String(getRoomId(c)) === String(id))) return prev
        wasAdded = true
        const next = { ...prev, [status]: [...list, { ...room, status }] }
        next.all = buildAllFromStatus(next)
        return next
      })

      // 실제로 추가된 경우에만 total 증가
      if (wasAdded) {
        setTotalElementsByStatus(prev => ({ ...prev, [status]: (prev[status] ?? 0) + 1 }))
      }
    }

    const removeFromStatus = (chatRoomId, status) => {
      setChatListByStatus(prev => {
        const list = (prev[status] ?? []).filter(c => String(getRoomId(c)) !== String(chatRoomId))
        const next = { ...prev, [status]: list }
        next.all = buildAllFromStatus(next)
        return next
      })
      setTotalElementsByStatus(prev => ({ ...prev, [status]: Math.max(0, (prev[status] ?? 1) - 1) }))
    }

    const removeFromStatuses = (chatRoomId, statuses) => {
      const arr = Array.isArray(statuses) ? statuses : [statuses]

      // 먼저 어떤 상태에 방이 실제로 존재하는지 확인 (중복 차감 방지)
      const statusesToUpdate = []
      setChatListByStatus(prev => {
        const next = { ...prev }
        arr.forEach(s => {
          const beforeLength = (next[s] ?? []).length
          next[s] = (next[s] ?? []).filter(c => String(getRoomId(c)) !== String(chatRoomId))
          const afterLength = next[s].length
          // 실제로 제거된 경우에만 total 업데이트 대상에 추가
          if (beforeLength > afterLength) {
            statusesToUpdate.push(s)
          }
        })
        next.all = buildAllFromStatus(next)
        return next
      })

      // 실제로 제거된 상태들만 total 감소
      if (statusesToUpdate.length > 0) {
        setTotalElementsByStatus(prev => {
          const next = { ...prev }
          statusesToUpdate.forEach(s => {
            next[s] = Math.max(0, (prev[s] ?? 1) - 1)
          })
          return next
        })
      }
    }

    deltaRef.current = { addToStatus, removeFromStatus, removeFromStatuses }
    return () => {
      deltaRef.current = null
    }
  }, [setChatListByStatus, setTotalElementsByStatus])

  return deltaRef
}
