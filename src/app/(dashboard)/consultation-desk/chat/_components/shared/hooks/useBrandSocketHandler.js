'use client'

import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setChatRoomClosed, addNewMessageFromSocket, addNewMessageRoom } from '@/store/chatSlice'
import { updateChatRoomLastMessage } from '@/store/leftMenuSlice'
import { getRoomId } from '../utils/listUtils'

/**
 * 브랜드 구독 소켓 메시지 핸들러
 * - 모든 changeType 처리
 * - API 호출 없이 델타 업데이트만 수행
 */
export function useBrandSocketHandler({
  leftMenuDelta,
  waitingChats,
  setWaitingChats,
  setAllTabRefreshTrigger,
  allTabRefreshTimeoutRef,
  selectedChatRoomId,
  /** 현재 표시 중인 방의 상태가 소켓으로 바뀌었을 때(예: 보류→상담중) Navbar 등 roomDetail 반영용 갱신 트리거 */
  onCurrentRoomStatusUpdate
}) {
  const dispatch = useDispatch()
  const agentId = useSelector(state => state.userInfo?.info?.agentId)

  const scheduleAllTabRefresh = useCallback(() => {
    if (allTabRefreshTimeoutRef.current) clearTimeout(allTabRefreshTimeoutRef.current)
    allTabRefreshTimeoutRef.current = setTimeout(() => {
      allTabRefreshTimeoutRef.current = null
      setAllTabRefreshTrigger(t => t + 1)
    }, 400)
  }, [setAllTabRefreshTrigger, allTabRefreshTimeoutRef])

  const handleBrandMessage = useCallback(
    body => {
      const changeType = body?.changeType
      const data = body?.data

      // 인입 (대기 큐 추가)
      if (
        changeType === 'INCOMING_CHAT_ROOM' ||
        changeType === 'INCOMING_CHAT_ROOM_CATEGORY' ||
        changeType === 'INCOMING_CHAT_ROOM_SEQUENTIALLY_ASSIGNMENT'
      ) {
        const room = data?.chatRoom ?? data
        const roomId = getRoomId(room)
        if (roomId != null) {
          setWaitingChats(prev => {
            if (prev.some(c => String(getRoomId(c)) === String(roomId))) return prev
            return [...prev, room]
          })
        }
        scheduleAllTabRefresh()
        return
      }

      // 대기/할당 제거
      if (changeType === 'REMOVE_WAIT_CHAT_ROOM') {
        const roomId = getRoomId(data?.chatRoom ?? data ?? data)
        if (roomId != null) {
          setWaitingChats(prev => prev.filter(c => String(getRoomId(c)) !== String(roomId)))
        }
        setAllTabRefreshTrigger(t => t + 1)
        return
      }
      if (changeType === 'REMOVE_ASSIGN_CHAT_ROOM') {
        const roomId = getRoomId(data?.chatRoom ?? data ?? data)
        if (roomId != null) leftMenuDelta?.removeFromStatus(roomId, 'ASSIGN')
        return
      }

      // 할당
      if (changeType === 'ASSIGN_CHAT_ROOM') {
        if (data && (body.agentId == null || body.agentId === agentId)) {
          const room = data?.chatRoom ?? data
          if (room) leftMenuDelta?.addToStatus(room, 'ASSIGN')
        }
        return
      }
      // 이관 받은 사람만: TAKE_OVER_CHAT_ROOM → 후처리/이관(보낸)에서 제거 후 이관(받은) 탭에 추가
      // (이관 보냈다가 돌려받은 경우: SUMMARY_WAITING·TRANSFER에 있던 건 제거하고 TAKE_OVER_ROOM으로만 표시)
      // 내가 이관 받은 건이므로 afterAgent는 넣지 않음 (From만 표시)
      if (changeType === 'TAKE_OVER_CHAT_ROOM') {
        if (body.agentId != null && body.agentId !== agentId) return
        const room = data?.chatRoom ?? data
        const roomId = getRoomId(room)
        if (roomId != null) {
          leftMenuDelta?.removeFromStatuses(roomId, ['SUMMARY_WAITING', 'TRANSFER'])
          const roomForReceived = { ...room, afterAgent: null }
          leftMenuDelta?.addToStatus(roomForReceived, 'TAKE_OVER_ROOM')
        }
        return
      }

      // 매니저 이관: 상담중/이관 탭에서 제거 (TRANSFER 포함)
      if (
        changeType === 'TAKE_OVER_CHAT_ROOM_BY_MANAGER_TO_TARGET_AGENT' ||
        changeType === 'TAKE_OVER_CHAT_ROOM_BY_MANAGER_TO_MAPPING_AGENT'
      ) {
        const roomId = getRoomId(data?.chatRoom ?? data ?? data)
        if (roomId != null) leftMenuDelta?.removeFromStatuses(roomId, ['ACTIVE', 'TAKE_OVER_ROOM', 'TRANSFER'])
        return
      }

      // 새 메시지
      if (changeType === 'NEW_CHAT_MESSAGE') {
        if (!data?.lastMessageInfo || data.lastMessageInfo.messageType === 'BROWSER_EXIT') return
        const msg = data.lastMessageInfo
        const roomId = data.chatRoomId
        const lastMessageInfo = {
          ...msg,
          createDate: msg.createDate ?? data.createDate ?? new Date().toISOString()
        }
        dispatch(
          addNewMessageFromSocket({
            messageData: { chatRoomId: roomId, lastMessageInfo }
          })
        )
        if (roomId != null && String(roomId) !== String(selectedChatRoomId)) {
          dispatch(addNewMessageRoom(roomId))
        }
        // 좌측 카드 마지막 메시지(미리보기) 갱신
        dispatch(updateChatRoomLastMessage({ chatRoomId: roomId, lastMessageInfo }))
        return
      }

      // 상담방 종료
      if (changeType === 'CLOSE_CHAT_ROOM') {
        const payload = data ?? body
        const roomId = getRoomId(payload)
        if (roomId != null && String(roomId) === String(selectedChatRoomId)) {
          dispatch(setChatRoomClosed(true))
        }
        setWaitingChats(prev => prev.filter(c => String(getRoomId(c)) !== String(roomId)))
        if (roomId != null) {
          leftMenuDelta?.removeFromStatuses(roomId, [
            'ASSIGN',
            'ACTIVE',
            'HOLD',
            'TAKE_OVER_ROOM',
            'TRANSFER',
            'SUMMARY_WAITING'
          ])
        }
        return
      }

      // 채팅방 상태 변경: updateChatRoomStatus → 상담중에서 제거 후 탭은 TRANSFER or SUMMARY_WAITING
      if (changeType === 'CHAT_ROOM_STATUS_UPDATE') {
        const payload = data ?? body
        const room = payload?.chatRoom ?? payload
        const roomId = getRoomId(room)
        const newStatus = payload?.status ?? data?.status
        const isMyAgent = payload?.agentId == null || payload?.agentId === agentId
        const roomAgentId = room?.agent?.id ?? payload?.agentId

        // 현재 표시 중인 방이면 roomDetail 갱신 트리거 (보류 자동 해제 등 → ChatNavbar 상태 반영)
        if (roomId != null && String(roomId) === String(selectedChatRoomId) && typeof onCurrentRoomStatusUpdate === 'function') {
          onCurrentRoomStatusUpdate()
        }

        if (room && roomId != null) {
          // TAKE_OVER_ROOM: 보낸 사람(A) → TRANSFER, 그 외 → SUMMARY_WAITING (후처리로 보이도록)
          if (newStatus === 'TAKE_OVER_ROOM') {
            leftMenuDelta?.removeFromStatuses(roomId, [
              'ASSIGN',
              'ACTIVE',
              'HOLD',
              'TAKE_OVER_ROOM',
              'TRANSFER',
              'SUMMARY_WAITING',
              'WAITING'
            ])
            if (roomAgentId != null && String(roomAgentId) === String(agentId)) {
              leftMenuDelta?.addToStatus({ ...room, status: 'TRANSFER' }, 'TRANSFER')
            } else {
              leftMenuDelta?.addToStatus({ ...room, status: 'SUMMARY_WAITING' }, 'SUMMARY_WAITING')
            }
            return
          }

          if (isMyAgent) {
            const END_STATUSES = ['SUMMARY_WAITING', 'COMPLETED']
            if (END_STATUSES.includes(newStatus) && String(roomId) === String(selectedChatRoomId)) {
              dispatch(setChatRoomClosed(true))
            }
            leftMenuDelta?.removeFromStatuses(roomId, [
              'ASSIGN',
              'ACTIVE',
              'HOLD',
              'TAKE_OVER_ROOM',
              'TRANSFER',
              'SUMMARY_WAITING',
              'WAITING'
            ])
            leftMenuDelta?.addToStatus({ ...room, status: newStatus }, newStatus)
          } else if (newStatus === 'SUMMARY_WAITING' || newStatus === 'COMPLETED') {
            leftMenuDelta?.removeFromStatuses(roomId, [
              'ASSIGN',
              'ACTIVE',
              'HOLD',
              'TAKE_OVER_ROOM',
              'TRANSFER',
              'SUMMARY_WAITING',
              'WAITING'
            ])
            leftMenuDelta?.addToStatus({ ...room, status: newStatus }, newStatus)
          }
        }
        return
      }

      // 일괄 처리 (BULK)
      if (changeType === 'NEW_CHAT_MESSAGE_BULK') {
        const items = Array.isArray(data) ? data : (data?.data ?? [])
        items.forEach(item => {
          const lastMessageInfoRaw = item?.lastMessageInfo ?? item
          const chatRoomId = item?.chatRoomId ?? data?.chatRoomId
          if (lastMessageInfoRaw?.id && chatRoomId && lastMessageInfoRaw.messageType !== 'BROWSER_EXIT') {
            const lastMessageInfo = {
              ...lastMessageInfoRaw,
              createDate:
                lastMessageInfoRaw.createDate ?? item.createDate ?? data?.createDate ?? new Date().toISOString()
            }
            dispatch(
              addNewMessageFromSocket({
                messageData: { chatRoomId, lastMessageInfo }
              })
            )
            if (String(chatRoomId) !== String(selectedChatRoomId)) {
              dispatch(addNewMessageRoom(chatRoomId))
            }
            dispatch(updateChatRoomLastMessage({ chatRoomId, lastMessageInfo }))
          }
        })
        return
      }
      if (changeType === 'ASSIGN_CHAT_ROOM_BULK') {
        if (body.agentId == null || body.agentId === agentId) {
          const rooms = data?.assignedRooms ?? (Array.isArray(data) ? data : (data?.data ?? []))
          rooms.forEach(room => leftMenuDelta?.addToStatus(room, 'ASSIGN'))
        }
        return
      }
      if (changeType === 'REMOVE_ASSIGN_CHAT_ROOM_BULK') {
        const list = Array.isArray(data) ? data : (data?.data ?? [])
        list.forEach(item => {
          if (item?.agentId == null || item?.agentId === agentId) {
            const roomId = getRoomId(item)
            if (roomId != null) leftMenuDelta?.removeFromStatus(roomId, 'ASSIGN')
          }
        })
        return
      }
      if (changeType === 'REMOVE_WAIT_CHAT_ROOM_BULK') {
        const list = Array.isArray(data) ? data : (data?.data ?? [])
        const ids = new Set(list.map(r => String(getRoomId(r))).filter(Boolean))
        if (ids.size > 0) {
          setWaitingChats(prev => prev.filter(c => !ids.has(String(getRoomId(c)))))
        }
        setAllTabRefreshTrigger(t => t + 1)
        return
      }
      if (changeType === 'CHAT_ROOM_STATUS_UPDATE_BULK') {
        const list = Array.isArray(data) ? data : (data?.data ?? [])
        const affectsCurrentRoom = list.some(
          item => String(getRoomId(item?.chatRoom ?? item)) === String(selectedChatRoomId)
        )
        if (affectsCurrentRoom && typeof onCurrentRoomStatusUpdate === 'function') {
          onCurrentRoomStatusUpdate()
        }
        list.forEach(item => {
          const room = item?.chatRoom ?? item
          const roomId = getRoomId(room)
          const newStatus = item?.status ?? room?.status
          if (roomId == null) return
          const roomAgentId = room?.agent?.id ?? item?.agentId
          leftMenuDelta?.removeFromStatuses(roomId, [
            'ASSIGN',
            'ACTIVE',
            'HOLD',
            'TAKE_OVER_ROOM',
            'TRANSFER',
            'SUMMARY_WAITING'
          ])
          if (newStatus === 'TAKE_OVER_ROOM') {
            if (roomAgentId != null && String(roomAgentId) === String(agentId)) {
              leftMenuDelta?.addToStatus({ ...room, status: 'TRANSFER' }, 'TRANSFER')
            } else if (room) {
              leftMenuDelta?.addToStatus({ ...room, status: 'SUMMARY_WAITING' }, 'SUMMARY_WAITING')
            }
          } else if (newStatus && room) {
            leftMenuDelta?.addToStatus({ ...room, status: newStatus }, newStatus)
          }
        })
        return
      }
    },
    [
      agentId,
      selectedChatRoomId,
      dispatch,
      leftMenuDelta,
      setWaitingChats,
      setAllTabRefreshTrigger,
      scheduleAllTabRefresh,
      onCurrentRoomStatusUpdate
    ]
  )

  return handleBrandMessage
}
