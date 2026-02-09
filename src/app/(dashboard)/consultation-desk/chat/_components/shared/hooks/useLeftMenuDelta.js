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
      setChatListByStatus(prev => {
        const list = prev[status] ?? []
        if (list.some(c => String(getRoomId(c)) === String(id))) return prev
        const next = { ...prev, [status]: [...list, { ...room, status }] }
        next.all = buildAllFromStatus(next)
        return next
      })
      setTotalElementsByStatus(prev => ({ ...prev, [status]: (prev[status] ?? 0) + 1 }))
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
      setChatListByStatus(prev => {
        const next = { ...prev }
        arr.forEach(s => {
          next[s] = (next[s] ?? []).filter(c => String(getRoomId(c)) !== String(chatRoomId))
        })
        next.all = buildAllFromStatus(next)
        return next
      })
    }

    deltaRef.current = { addToStatus, removeFromStatus, removeFromStatuses }
    return () => {
      deltaRef.current = null
    }
  }, [setChatListByStatus, setTotalElementsByStatus])

  return deltaRef
}
