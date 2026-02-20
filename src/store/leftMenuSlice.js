/**
 * 상담데스크 LeftMenu 탭별 채팅방 목록 상태
 * - chatListByStatus, totalElementsByStatus, pageByStatus, hasMoreByStatus
 */
import { createSlice } from '@reduxjs/toolkit'
import {
  INITIAL_CHAT_LIST_BY_STATUS,
  INITIAL_TOTAL_ELEMENTS_BY_STATUS,
  INITIAL_PAGE_BY_STATUS,
  INITIAL_HAS_MORE_BY_STATUS,
  TAB_VALUES
} from '@/app/(dashboard)/consultation-desk/chat/_components/shared/constants'
import { buildAllFromStatus } from '@/app/(dashboard)/consultation-desk/chat/_components/shared/utils/leftMenuOptimisticUtils'
import { getRoomId } from '@/app/(dashboard)/consultation-desk/chat/_components/shared/utils/listUtils'

const initialState = {
  chatListByStatus: { ...INITIAL_CHAT_LIST_BY_STATUS },
  totalElementsByStatus: { ...INITIAL_TOTAL_ELEMENTS_BY_STATUS },
  pageByStatus: { ...INITIAL_PAGE_BY_STATUS },
  hasMoreByStatus: { ...INITIAL_HAS_MORE_BY_STATUS }
}

const leftMenuSlice = createSlice({
  name: 'leftMenu',
  initialState,
  reducers: {
    /** 브랜드 비선택 시 목록/총개수 초기화, page/hasMore는 all만 유지 */
    resetLeftMenuLists(state) {
      state.chatListByStatus = { ...INITIAL_CHAT_LIST_BY_STATUS }
      state.totalElementsByStatus = { ...INITIAL_TOTAL_ELEMENTS_BY_STATUS }
      const keepAllPage = state.pageByStatus.all
      const keepAllHasMore = state.hasMoreByStatus.all
      state.pageByStatus = { ...INITIAL_PAGE_BY_STATUS, all: keepAllPage }
      state.hasMoreByStatus = { ...INITIAL_HAS_MORE_BY_STATUS, all: keepAllHasMore }
    },

    /** 메인 API(상태별) 조회 결과 반영. all 탭은 기존 값 유지 */
    setMainStatusResults(state, action) {
      const { results, totalElements } = action.payload
      if (!results || typeof results !== 'object') return
      const prevAll = state.chatListByStatus.all ?? []
      const prevTotalAll = state.totalElementsByStatus.all ?? 0
      const prevPageAll = state.pageByStatus.all ?? 1
      const prevHasMoreAll = state.hasMoreByStatus.all ?? false

      TAB_VALUES.forEach(key => {
        if (key === 'all') return
        if (Object.prototype.hasOwnProperty.call(results, key)) {
          state.chatListByStatus[key] = results[key] ?? []
          state.totalElementsByStatus[key] = totalElements?.[key] ?? 0
          state.pageByStatus[key] = 1
          const len = (results[key] ?? []).length
          const total = totalElements?.[key] ?? 0
          state.hasMoreByStatus[key] = len < total
        }
      })
      state.chatListByStatus.all = prevAll
      state.totalElementsByStatus.all = prevTotalAll
      state.pageByStatus.all = prevPageAll
      state.hasMoreByStatus.all = prevHasMoreAll
    },

    /** 전체(all) 탭 API 조회 결과 반영 */
    setAllTabResults(state, action) {
      const { list, total } = action.payload
      state.chatListByStatus.all = Array.isArray(list) ? list : []
      state.totalElementsByStatus.all = typeof total === 'number' ? total : 0
      state.pageByStatus.all = 1
      state.hasMoreByStatus.all = (state.chatListByStatus.all.length || 0) < (state.totalElementsByStatus.all || 0)
    },

    /** chatListByStatus 전체 교체 (moveChatBetweenStatuses 결과 등) */
    replaceChatListByStatus(state, action) {
      const payload = action.payload
      if (payload && typeof payload === 'object') {
        state.chatListByStatus = payload
      }
    },

    /** fromStatus → toStatus 이동 시 total만 조정 */
    adjustTotalsForMove(state, action) {
      const { fromStatus, toStatus } = action.payload
      if (!fromStatus || !toStatus) return
      const from = state.totalElementsByStatus[fromStatus] ?? 0
      const to = state.totalElementsByStatus[toStatus] ?? 0
      state.totalElementsByStatus[fromStatus] = Math.max(0, from - 1)
      state.totalElementsByStatus[toStatus] = to + 1
    },

    /** 특정 탭 total만 부분 병합 (낙관적 상담 시작 시 WAITING/ACTIVE 등) */
    mergeTotalElementsSlice(state, action) {
      const updates = action.payload
      if (updates && typeof updates === 'object') {
        Object.keys(updates).forEach(key => {
          if (Object.prototype.hasOwnProperty.call(state.totalElementsByStatus, key)) {
            state.totalElementsByStatus[key] = updates[key]
          }
        })
      }
    },

    /** 특정 탭 목록·총개수 교체 (이관 후 SUMMARY_WAITING 재조회 등) */
    setStatusListAndTotal(state, action) {
      const { status, list, total } = action.payload
      if (!status) return
      state.chatListByStatus[status] = Array.isArray(list) ? list : []
      state.totalElementsByStatus[status] = typeof total === 'number' ? total : 0
      if (status !== 'all') {
        state.chatListByStatus.all = buildAllFromStatus(state.chatListByStatus)
      }
    },

    /** 특정 탭 목록에 추가 (더보기) */
    appendChatListForStatus(state, action) {
      const { status, items } = action.payload
      if (!status || !Array.isArray(items)) return
      const prev = state.chatListByStatus[status] ?? []
      state.chatListByStatus[status] = [...prev, ...items]
      if (status !== 'all') {
        state.chatListByStatus.all = buildAllFromStatus(state.chatListByStatus)
      }
    },

    setHasMoreForStatus(state, action) {
      const { status, hasMore } = action.payload
      if (status != null) state.hasMoreByStatus[status] = !!hasMore
    },

    setPageForStatus(state, action) {
      const { status, page } = action.payload
      if (status != null && typeof page === 'number') state.pageByStatus[status] = page
    },

    /** 소켓 델타: 해당 상태 탭에 방 추가 */
    addRoomToStatus(state, action) {
      const { room, status } = action.payload
      const id = getRoomId(room)
      if (id == null || !status) return
      const list = state.chatListByStatus[status] ?? []
      if (list.some(c => String(getRoomId(c)) === String(id))) return
      state.chatListByStatus[status] = [...list, { ...room, status }]
      state.totalElementsByStatus[status] = (state.totalElementsByStatus[status] ?? 0) + 1
      state.chatListByStatus.all = buildAllFromStatus(state.chatListByStatus)
    },

    /** 소켓 델타: 해당 상태 탭에서 방 제거 */
    removeRoomFromStatus(state, action) {
      const { chatRoomId, status } = action.payload
      if (chatRoomId == null || !status) return
      const list = (state.chatListByStatus[status] ?? []).filter(c => String(getRoomId(c)) !== String(chatRoomId))
      state.chatListByStatus[status] = list
      state.totalElementsByStatus[status] = Math.max(0, (state.totalElementsByStatus[status] ?? 1) - 1)
      state.chatListByStatus.all = buildAllFromStatus(state.chatListByStatus)
    },

    /** 소켓 델타: 여러 상태 탭에서 해당 방 제거 (한 상태에서만 total 감소) */
    removeRoomFromStatuses(state, action) {
      const { chatRoomId, statuses } = action.payload
      if (chatRoomId == null) return
      const arr = Array.isArray(statuses) ? statuses : [statuses]
      let fromStatus = null
      arr.forEach(s => {
        const list = state.chatListByStatus[s] ?? []
        const hadRoom = list.some(c => String(getRoomId(c)) === String(chatRoomId))
        if (hadRoom) fromStatus = s
        state.chatListByStatus[s] = list.filter(c => String(getRoomId(c)) !== String(chatRoomId))
      })
      state.chatListByStatus.all = buildAllFromStatus(state.chatListByStatus)
      if (fromStatus != null) {
        state.totalElementsByStatus[fromStatus] = Math.max(0, (state.totalElementsByStatus[fromStatus] ?? 1) - 1)
      }
    },

    /** 이관 성공 시 afterAgent/takeOverMemo 등 지정 room만 패치 (후처리·이관 탭 표시용) */
    mergeRoomPayload(state, action) {
      const { chatRoomId, payload, statuses } = action.payload
      if (chatRoomId == null || !payload || typeof payload !== 'object') return
      const statusList = Array.isArray(statuses) ? statuses : [statuses].filter(Boolean)
      statusList.forEach(s => {
        const list = state.chatListByStatus[s] ?? []
        const idx = list.findIndex(c => String(getRoomId(c)) === String(chatRoomId))
        if (idx !== -1) {
          const next = [...list]
          next[idx] = { ...next[idx], ...payload }
          state.chatListByStatus[s] = next
        }
      })
      state.chatListByStatus.all = buildAllFromStatus(state.chatListByStatus)
    },

    /** NEW_CHAT_MESSAGE 수신 시 해당 방의 마지막 메시지(미리보기)만 갱신 */
    updateChatRoomLastMessage(state, action) {
      const { chatRoomId, lastMessageInfo } = action.payload
      if (chatRoomId == null || !lastMessageInfo || typeof lastMessageInfo !== 'object') return
      const idStr = String(chatRoomId)
      Object.keys(state.chatListByStatus || {}).forEach(status => {
        const list = state.chatListByStatus[status] ?? []
        const idx = list.findIndex(c => String(getRoomId(c)) === idStr)
        if (idx !== -1) {
          const next = [...list]
          next[idx] = { ...next[idx], lastMessageInfo }
          state.chatListByStatus[status] = next
        }
      })
      state.chatListByStatus.all = buildAllFromStatus(state.chatListByStatus)
    }
  }
})

export const {
  resetLeftMenuLists,
  setMainStatusResults,
  setAllTabResults,
  replaceChatListByStatus,
  adjustTotalsForMove,
  mergeTotalElementsSlice,
  setStatusListAndTotal,
  appendChatListForStatus,
  setHasMoreForStatus,
  setPageForStatus,
  addRoomToStatus,
  removeRoomFromStatus,
  removeRoomFromStatuses,
  mergeRoomPayload,
  updateChatRoomLastMessage
} = leftMenuSlice.actions

export default leftMenuSlice.reducer
