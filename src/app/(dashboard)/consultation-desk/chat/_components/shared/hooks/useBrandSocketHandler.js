'use client'

import { useCallback, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  setChatRoomClosed,
  addNewMessageFromSocket,
  addNewMessageRoom,
  addWaitingRoom,
  removeWaitingRoom,
  removeWaitingRooms,
  addRoomToStatus,
  removeRoomFromStatuses,
  updateChatRoomLastMessage,
  incrementAllTabRefreshVersion,
  incrementCurrentRoomDetailVersion
} from '@/store/chatSlice'
import { getRoomId } from '../utils/listUtils'

/**
 * 브랜드 구독 소켓 메시지 핸들러 (Redux만 사용, 인자 없음)
 */
export function useBrandSocketHandler() {
  const dispatch = useDispatch()
  const agentId = useSelector(state => state.userInfo?.info?.agentId)
  const selectedChatRoomId = useSelector(state => state.chat?.displayingChatRoomId)
  const allTabRefreshTimeoutRef = useRef(null)

  const scheduleAllTabRefresh = useCallback(() => {
    if (allTabRefreshTimeoutRef.current) clearTimeout(allTabRefreshTimeoutRef.current)
    allTabRefreshTimeoutRef.current = setTimeout(() => {
      allTabRefreshTimeoutRef.current = null
      dispatch(incrementAllTabRefreshVersion())
    }, 400)
  }, [dispatch])

  const handleBrandMessage = useCallback(
    body => {
      const changeType = body?.changeType
      const data = body?.data

      if (
        changeType === 'INCOMING_CHAT_ROOM' ||
        changeType === 'INCOMING_CHAT_ROOM_CATEGORY' ||
        changeType === 'INCOMING_CHAT_ROOM_SEQUENTIALLY_ASSIGNMENT'
      ) {
        const room = data?.chatRoom ?? data
        const roomId = getRoomId(room)
        if (roomId != null) dispatch(addWaitingRoom(room))
        scheduleAllTabRefresh()
        return
      }

      if (changeType === 'REMOVE_WAIT_CHAT_ROOM') {
        const roomId = getRoomId(data?.chatRoom ?? data ?? data)
        if (roomId != null) dispatch(removeWaitingRoom(roomId))
        dispatch(incrementAllTabRefreshVersion())
        return
      }
      if (changeType === 'REMOVE_ASSIGN_CHAT_ROOM') {
        const roomId = getRoomId(data?.chatRoom ?? data ?? data)
        if (roomId != null) dispatch(removeRoomFromStatuses({ chatRoomId: roomId, statuses: ['ASSIGN'] }))
        return
      }

      if (changeType === 'ASSIGN_CHAT_ROOM') {
        if (data && (body.agentId == null || body.agentId === agentId)) {
          const room = data?.chatRoom ?? data
          if (room) dispatch(addRoomToStatus({ room, status: 'ASSIGN' }))
        }
        return
      }
      if (changeType === 'TAKE_OVER_CHAT_ROOM') {
        if (body.agentId != null && body.agentId !== agentId) return
        const room = data?.chatRoom ?? data
        const roomId = getRoomId(room)
        if (roomId != null) {
          dispatch(removeRoomFromStatuses({ chatRoomId: roomId, statuses: ['SUMMARY_WAITING', 'TRANSFER'] }))
          dispatch(addRoomToStatus({ room: { ...room, afterAgent: null }, status: 'TAKE_OVER_ROOM' }))
        }
        return
      }

      if (
        changeType === 'TAKE_OVER_CHAT_ROOM_BY_MANAGER_TO_TARGET_AGENT' ||
        changeType === 'TAKE_OVER_CHAT_ROOM_BY_MANAGER_TO_MAPPING_AGENT'
      ) {
        const roomId = getRoomId(data?.chatRoom ?? data ?? data)
        if (roomId != null) {
          dispatch(removeRoomFromStatuses({ chatRoomId: roomId, statuses: ['ACTIVE', 'TAKE_OVER_ROOM', 'TRANSFER'] }))
        }
        return
      }

      if (changeType === 'NEW_CHAT_MESSAGE') {
        if (!data?.lastMessageInfo || data.lastMessageInfo.messageType === 'BROWSER_EXIT') return
        const msg = data.lastMessageInfo
        const roomId = data.chatRoomId
        const lastMessageInfo = {
          ...msg,
          createDate: msg.createDate ?? data.createDate ?? new Date().toISOString()
        }
        dispatch(addNewMessageFromSocket({ messageData: { chatRoomId: roomId, lastMessageInfo } }))
        if (roomId != null && String(roomId) !== String(selectedChatRoomId)) {
          dispatch(addNewMessageRoom(roomId))
        }
        dispatch(updateChatRoomLastMessage({ chatRoomId: roomId, lastMessageInfo }))
        return
      }

      if (changeType === 'CLOSE_CHAT_ROOM') {
        const payload = data ?? body
        const roomId = getRoomId(payload)
        if (roomId != null && String(roomId) === String(selectedChatRoomId)) {
          dispatch(setChatRoomClosed(true))
        }
        if (roomId != null) dispatch(removeWaitingRoom(roomId))
        if (roomId != null) {
          dispatch(
            removeRoomFromStatuses({
              chatRoomId: roomId,
              statuses: [
                'ASSIGN',
                'ACTIVE',
                'HOLD',
                'TAKE_OVER_ROOM',
                'TRANSFER',
                'SUMMARY_WAITING'
              ]
            })
          )
        }
        return
      }

      if (changeType === 'CHAT_ROOM_STATUS_UPDATE') {
        const payload = data ?? body
        const room = payload?.chatRoom ?? payload
        const roomId = getRoomId(room)
        const newStatus = payload?.status ?? data?.status
        const isMyAgent = payload?.agentId == null || payload?.agentId === agentId
        const roomAgentId = room?.agent?.id ?? payload?.agentId

        if (roomId != null && String(roomId) === String(selectedChatRoomId)) {
          dispatch(incrementCurrentRoomDetailVersion())
        }

        if (room && roomId != null) {
          if (newStatus === 'TAKE_OVER_ROOM') {
            dispatch(
              removeRoomFromStatuses({
                chatRoomId: roomId,
                statuses: [
                  'ASSIGN',
                  'ACTIVE',
                  'HOLD',
                  'TAKE_OVER_ROOM',
                  'TRANSFER',
                  'SUMMARY_WAITING',
                  'WAITING'
                ]
              })
            )
            if (roomAgentId != null && String(roomAgentId) === String(agentId)) {
              dispatch(addRoomToStatus({ room: { ...room, status: 'TRANSFER' }, status: 'TRANSFER' }))
            } else {
              dispatch(addRoomToStatus({ room: { ...room, status: 'SUMMARY_WAITING' }, status: 'SUMMARY_WAITING' }))
            }
            return
          }

          if (isMyAgent) {
            const END_STATUSES = ['SUMMARY_WAITING', 'COMPLETED']
            if (END_STATUSES.includes(newStatus) && String(roomId) === String(selectedChatRoomId)) {
              dispatch(setChatRoomClosed(true))
            }
            dispatch(
              removeRoomFromStatuses({
                chatRoomId: roomId,
                statuses: [
                  'ASSIGN',
                  'ACTIVE',
                  'HOLD',
                  'TAKE_OVER_ROOM',
                  'TRANSFER',
                  'SUMMARY_WAITING',
                  'WAITING'
                ]
              })
            )
            dispatch(addRoomToStatus({ room: { ...room, status: newStatus }, status: newStatus }))
          } else if (newStatus === 'SUMMARY_WAITING' || newStatus === 'COMPLETED') {
            dispatch(
              removeRoomFromStatuses({
                chatRoomId: roomId,
                statuses: [
                  'ASSIGN',
                  'ACTIVE',
                  'HOLD',
                  'TAKE_OVER_ROOM',
                  'TRANSFER',
                  'SUMMARY_WAITING',
                  'WAITING'
                ]
              })
            )
            dispatch(addRoomToStatus({ room: { ...room, status: newStatus }, status: newStatus }))
          }
        }
        return
      }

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
            dispatch(addNewMessageFromSocket({ messageData: { chatRoomId, lastMessageInfo } }))
            if (String(chatRoomId) !== String(selectedChatRoomId)) dispatch(addNewMessageRoom(chatRoomId))
            dispatch(updateChatRoomLastMessage({ chatRoomId, lastMessageInfo }))
          }
        })
        return
      }
      if (changeType === 'ASSIGN_CHAT_ROOM_BULK') {
        if (body.agentId == null || body.agentId === agentId) {
          const rooms = data?.assignedRooms ?? (Array.isArray(data) ? data : (data?.data ?? []))
          rooms.forEach(room => dispatch(addRoomToStatus({ room, status: 'ASSIGN' })))
        }
        return
      }
      if (changeType === 'REMOVE_ASSIGN_CHAT_ROOM_BULK') {
        const list = Array.isArray(data) ? data : (data?.data ?? [])
        list.forEach(item => {
          if (item?.agentId == null || item?.agentId === agentId) {
            const roomId = getRoomId(item)
            if (roomId != null) dispatch(removeRoomFromStatuses({ chatRoomId: roomId, statuses: ['ASSIGN'] }))
          }
        })
        return
      }
      if (changeType === 'REMOVE_WAIT_CHAT_ROOM_BULK') {
        const list = Array.isArray(data) ? data : (data?.data ?? [])
        const ids = list.map(r => String(getRoomId(r))).filter(Boolean)
        if (ids.length > 0) dispatch(removeWaitingRooms(ids))
        dispatch(incrementAllTabRefreshVersion())
        return
      }
      if (changeType === 'CHAT_ROOM_STATUS_UPDATE_BULK') {
        const list = Array.isArray(data) ? data : (data?.data ?? [])
        const affectsCurrentRoom = list.some(
          item => String(getRoomId(item?.chatRoom ?? item)) === String(selectedChatRoomId)
        )
        if (affectsCurrentRoom) dispatch(incrementCurrentRoomDetailVersion())
        list.forEach(item => {
          const room = item?.chatRoom ?? item
          const roomId = getRoomId(room)
          const newStatus = item?.status ?? room?.status
          if (roomId == null) return
          const roomAgentId = room?.agent?.id ?? item?.agentId
          dispatch(
            removeRoomFromStatuses({
              chatRoomId: roomId,
              statuses: [
                'ASSIGN',
                'ACTIVE',
                'HOLD',
                'TAKE_OVER_ROOM',
                'TRANSFER',
                'SUMMARY_WAITING'
              ]
            })
          )
          if (newStatus === 'TAKE_OVER_ROOM') {
            if (roomAgentId != null && String(roomAgentId) === String(agentId)) {
              dispatch(addRoomToStatus({ room: { ...room, status: 'TRANSFER' }, status: 'TRANSFER' }))
            } else if (room) {
              dispatch(addRoomToStatus({ room: { ...room, status: 'SUMMARY_WAITING' }, status: 'SUMMARY_WAITING' }))
            }
          } else if (newStatus && room) {
            dispatch(addRoomToStatus({ room: { ...room, status: newStatus }, status: newStatus }))
          }
        })
      }
    },
    [agentId, selectedChatRoomId, dispatch, scheduleAllTabRefresh]
  )

  return handleBrandMessage
}
