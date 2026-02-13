/**
 * 채팅 WebSocket 메시지 검증·처리 유틸
 * - ChatSocketController에서 사용 (STOMP/비JSON/브랜드 구독 제외 후 새 메시지 푸시)
 */

import { addNewMessageFromSocket } from '@/store/chatSlice'

export const STOMP_FRAME_PREFIXES = [
  'CONNECT',
  'CONNECTED',
  'SEND',
  'SUBSCRIBE',
  'UNSUBSCRIBE',
  'BEGIN',
  'COMMIT',
  'ABORT',
  'ACK',
  'NACK',
  'DISCONNECT',
  'MESSAGE',
  'ERROR',
  'HEARTBEAT'
]

export function isStompFrame(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return false
  const first = raw.trim().split('\n')[0]
  return STOMP_FRAME_PREFIXES.some(p => first.startsWith(p))
}

export function isJsonMessage(raw) {
  if (typeof raw !== 'string') return false
  const t = raw.trim()
  return t.startsWith('{') && t.endsWith('}')
}

export function isBrandSubscribeMessage(data) {
  return data?.subscriptionId != null && String(data.subscriptionId).includes('subscribe')
}

export function isValidMessageData(messageData) {
  return messageData?.lastMessageInfo?.id != null
}

export function isMessageForCurrentRoom(messageData, getState) {
  if (!messageData?.chatRoomId) return true
  const state = getState()
  const chat = state.chat
  const current = chat?.currentChatRoomId
  const displaying = chat?.displayingChatRoomId
  return current === messageData.chatRoomId || displaying === messageData.chatRoomId
}

export function isDuplicateMessage(messageId, getState) {
  const list = getState().chat?.messageIdList ?? []
  return list.includes(messageId)
}

/**
 * 현재 방·중복 검사 후 스토어에 새 메시지 디스패치
 */
export function pushNewMessageIfValid(messageData, getState, dispatch) {
  if (!isMessageForCurrentRoom(messageData, getState)) return
  if (!isValidMessageData(messageData)) return
  if (isDuplicateMessage(messageData.lastMessageInfo.id, getState)) return
  dispatch(addNewMessageFromSocket({ messageData }))
}
