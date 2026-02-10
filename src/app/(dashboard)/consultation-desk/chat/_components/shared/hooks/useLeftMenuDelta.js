'use client'

import { useEffect, useRef } from 'react'
import { useDispatch } from 'react-redux'
import { addRoomToStatus, removeRoomFromStatus, removeRoomFromStatuses } from '@/store/leftMenuSlice'

/**
 * 좌측 메뉴 뷰 로직 업데이트 함수 제공 (Redux 디스패치)
 * - API 호출 없이 목록만 add/remove
 * - ref로 page에 노출
 */
export function useLeftMenuDelta() {
  const dispatch = useDispatch()
  const deltaRef = useRef(null)

  useEffect(() => {
    const addToStatus = (room, status) => {
      dispatch(addRoomToStatus({ room, status }))
    }
    const removeFromStatus = (chatRoomId, status) => {
      dispatch(removeRoomFromStatus({ chatRoomId, status }))
    }
    const removeFromStatuses = (chatRoomId, statuses) => {
      dispatch(removeRoomFromStatuses({ chatRoomId, statuses }))
    }
    deltaRef.current = { addToStatus, removeFromStatus, removeFromStatuses }
    return () => {
      deltaRef.current = null
    }
  }, [dispatch])

  return deltaRef
}
