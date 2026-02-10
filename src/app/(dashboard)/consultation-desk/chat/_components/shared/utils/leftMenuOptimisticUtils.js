/**
 * LeftMenu 낙관적 업데이트 유틸 (상태 이동, 카운트 조정, 전체 탭 필터 → API statuses)
 */

import { FILTER_MENU_OPTIONS, FILTER_ID_TO_STATUS, ALL_TAB_STATUSES } from '../constants'

/** all 배열 생성 순서 (단일 출처). TRANSFER=이관 보낸, TAKE_OVER_ROOM=이관 받은 */
export const LIST_ORDER = ['ASSIGN', 'ACTIVE', 'HOLD', 'SUMMARY_WAITING', 'COMPLETED', 'TAKE_OVER_ROOM', 'TRANSFER', 'WAITING']

export const buildAllFromStatus = byStatus => LIST_ORDER.flatMap(k => byStatus[k] ?? [])

/** 상담 수락 시 넣는 placeholder agent */
export const createPlaceholderAgent = () => ({
  callWorkingStatus: 'WORKING',
  createBy: 'user1',
  createDate: Date.now(),
  email: 'agent@thewc.co.kr',
  id: 1,
  loginId: 'agent123',
  modifyBy: 'user1',
  modifyDate: Date.now(),
  name: '상담사',
  ticketAgentId: 1000,
  workingStatus: 'WORKING'
})

/**
 * 채팅 한 건을 fromStatus → toStatus로 옮긴 새 chatListByStatus 반환.
 * @param {Object} prev - 이전 chatListByStatus
 * @param {{ fromStatus: string, toStatus: string, chatRoomId: string|number, transform?: (c: object) => object }} opts
 * @returns {{ chatListByStatus: Object, fromStatus: string, toStatus: string } | null}
 */
export function moveChatBetweenStatuses(prev, { fromStatus, toStatus, chatRoomId, transform = c => c }) {
  const fromList = prev[fromStatus] ?? []
  const chat = fromList.find(c => c.chatRoomId != null && String(c.chatRoomId) === String(chatRoomId))
  if (!chat) return null

  const newFrom = fromList.filter(c => c.chatRoomId == null || String(c.chatRoomId) !== String(chatRoomId))
  const toList = prev[toStatus] ?? []
  const newTo = [...toList, transform(chat)]
  const next = { ...prev, [fromStatus]: newFrom, [toStatus]: newTo }
  next.all = buildAllFromStatus(next)
  return { chatListByStatus: next, fromStatus, toStatus }
}

/** totalElementsByStatus에서 from -1, to +1 */
export function adjustTotalsForMove(prev, fromStatus, toStatus) {
  return {
    ...prev,
    [fromStatus]: Math.max(0, (prev[fromStatus] ?? 0) - 1),
    [toStatus]: (prev[toStatus] ?? 0) + 1
  }
}

/** 전체 탭 API용 statuses: filterSelectValue(필터 id 배열) → API statuses 문자열 */
export function getAllTabStatusesFromFilter(filterSelectValue) {
  if (!Array.isArray(filterSelectValue) || filterSelectValue.length === 0) return ALL_TAB_STATUSES
  const allIds = FILTER_MENU_OPTIONS.map(opt => String(opt.id))
  const selected = filterSelectValue.map(String)
  const isAllSelected = allIds.every(id => selected.includes(id))
  if (isAllSelected) return ALL_TAB_STATUSES
  const statuses = selected.map(id => FILTER_ID_TO_STATUS[id]).filter(Boolean)
  return statuses.length > 0 ? statuses.join(',') : ALL_TAB_STATUSES
}
