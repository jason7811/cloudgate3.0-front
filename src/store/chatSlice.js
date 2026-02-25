/**
 * 상담데스크 채팅·목록 통합 상태
 * - 세션: 현재 채팅방, 메시지, 소켓(연결/메시지/뱃지/대기열)
 * - 좌측 목록: 탭별 채팅방 목록, 페이지네이션, 소켓 델타
 */
import { createSlice } from '@reduxjs/toolkit'
import {
  INITIAL_CHAT_LIST_BY_STATUS,
  INITIAL_TOTAL_ELEMENTS_BY_STATUS,
  INITIAL_PAGE_BY_STATUS,
  INITIAL_HAS_MORE_BY_STATUS,
  TAB_VALUES
} from '@/app/(dashboard)/consultation-desk/chat/_components/shared/constants'
import {
  buildAllFromStatus,
  createPlaceholderAgent
} from '@/app/(dashboard)/consultation-desk/chat/_components/shared/utils/leftMenuOptimisticUtils'
import { getRoomId } from '@/app/(dashboard)/consultation-desk/chat/_components/shared/utils/listUtils'

const initialState = {
  // ---- 세션·메시지 ----
  isConnected: false,
  currentChatRoomId: null,
  displayingChatRoomId: null,
  /** 현재 표시 중인 방 상세 (ChatNavbar 등). 표시 방 변경 시 null 후 API로 채움 */
  currentRoomDetail: null,
  currentChat: { chatRoomId: null, chat: [] },
  messageIdList: [],
  agentId: null,
  workPlaceId: null,
  isChatRoomClosed: false,
  activeChatRooms: [],
  waitingChatRooms: [],
  typing: null,
  inferredKeys: null,
  newMessageRoomIds: {},
  currentRoomDetailVersion: 0,

  // ---- 좌측 목록 (탭별·페이지네이션) ----
  chatListByStatus: { ...INITIAL_CHAT_LIST_BY_STATUS },
  totalElementsByStatus: { ...INITIAL_TOTAL_ELEMENTS_BY_STATUS },
  pageByStatus: { ...INITIAL_PAGE_BY_STATUS },
  hasMoreByStatus: { ...INITIAL_HAS_MORE_BY_STATUS },
  /** 소켓 TAKE_OVER_CHAT_ROOM 수신 시 저장하는 beforeAgent (chatRoomId → beforeAgent). 목록 표시 시 병합 */
  socketBeforeAgentByChatRoomId: {}
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    // * ---- 연결·현재 방 ----
    /** 소켓 연결 여부 */
    setConnectionStatus(state, action) {
      state.isConnected = !!action.payload
    },
    /** Redux에서 참조하는 현재 채팅방 ID */
    setCurrentChatRoomId(state, action) {
      state.currentChatRoomId = action.payload
    },
    /** UI에 표시 중인 채팅방 ID. 바뀌면 currentRoomDetail 초기화(다른 방 상세 로드 전) */
    setDisplayingChatRoomId(state, action) {
      const next = action.payload
      if (String(state.displayingChatRoomId) !== String(next)) state.currentRoomDetail = null
      state.displayingChatRoomId = next
    },
    /** 현재 표시 방 상세 (API 조회 후 또는 pick 낙관용) */
    setCurrentRoomDetail(state, action) {
      state.currentRoomDetail = action.payload ?? null
    },
    /** 현재 방 종료 여부 (소켓 CLOSE 등) */
    setChatRoomClosed(state, action) {
      state.isChatRoomClosed = !!action.payload
    },
    /** 로그인 상담사 ID */
    setAgentId(state, action) {
      state.agentId = action.payload
    },
    /** 작업장 ID (소켓 구독 키 등) */
    setWorkPlaceId(state, action) {
      state.workPlaceId = action.payload
    },

    // * ---- 메시지 ----
    /** API로 불러온 메시지 목록으로 currentChat 교체 + messageIdList 갱신 */
    addChatMessages(state, action) {
      const { chatRoomId, messages } = action.payload
      if (chatRoomId == null || !Array.isArray(messages)) return
      state.currentChat = { chatRoomId, chat: messages }
      state.messageIdList = [...new Set([...state.messageIdList, ...messages.map(m => m.id).filter(Boolean)])]
    },
    /** 소켓 NEW_CHAT_MESSAGE: 현재 표시 중인 방에만 메시지 1건 추가 (중복 제외) */
    addNewMessageFromSocket(state, action) {
      const { messageData } = action.payload
      const roomId = messageData?.chatRoomId
      const msg = messageData?.lastMessageInfo
      if (!msg?.id) return
      if (state.messageIdList.includes(msg.id)) return
      const roomStr = String(roomId)
      if (state.displayingChatRoomId == null || String(state.displayingChatRoomId) !== roomStr) return
      if (state.currentChat.chatRoomId == null || String(state.currentChat.chatRoomId) !== roomStr) return
      state.currentChat.chat.push(msg)
      state.messageIdList.push(msg.id)
    },
    /** 전송 실패 등 로컬 메시지 1건 추가 (temp id는 messageIdList 제외) */
    addLocalMessage(state, action) {
      const { chatRoomId, message } = action.payload
      if (chatRoomId == null || !message) return
      const roomStr = String(chatRoomId)
      if (state.currentChat.chatRoomId == null || String(state.currentChat.chatRoomId) !== roomStr) return
      state.currentChat.chat.push(message)
      const id = message.id
      if (id && typeof id === 'string' && !id.startsWith('temp-')) state.messageIdList.push(id)
    },
    /** 재전송/삭제 시 메시지 1건 제거 */
    removeMessage(state, action) {
      const { chatRoomId, messageId } = action.payload
      if (chatRoomId == null || messageId == null) return
      const roomStr = String(chatRoomId)
      if (state.currentChat.chatRoomId == null || String(state.currentChat.chatRoomId) !== roomStr) return
      const idx = state.currentChat.chat.findIndex(m => m.id === messageId)
      if (idx !== -1) state.currentChat.chat.splice(idx, 1)
      const listIdx = state.messageIdList.indexOf(messageId)
      if (listIdx !== -1) state.messageIdList.splice(listIdx, 1)
    },

    /** 활성 채팅방 목록 (외부 설정용) */
    setActiveChatRooms(state, action) {
      state.activeChatRooms = action.payload ?? []
    },
    /** AI 추론 결과 키 (COMPLETE_AI_INFERENCE 등) */
    setInferredKeys(state, action) {
      state.inferredKeys = action.payload ?? null
    },
    /** NEW_CHAT_MESSAGE 수신 시 해당 방 새 메시지 뱃지 on (좌측 카드용) */
    addNewMessageRoom(state, action) {
      const id = action.payload != null ? String(action.payload) : null
      if (!id) return
      if (!state.newMessageRoomIds) state.newMessageRoomIds = {}
      state.newMessageRoomIds[id] = true
    },
    /** 카드 클릭 등으로 해당 방 새 메시지 뱃지 off */
    clearNewMessageRoom(state, action) {
      const id = action.payload != null ? String(action.payload) : null
      if (!id || !state.newMessageRoomIds) return
      delete state.newMessageRoomIds[id]
    },

    // * ---- 대기열 (Navbar·소켓) ----
    /** 대기열 전체 교체 (getWaitingStatus API 초기 로드) */
    setWaitingChatRooms(state, action) {
      state.waitingChatRooms = Array.isArray(action.payload) ? action.payload : []
    },
    /** 소켓 인입: 대기열에 방 1건 추가 (이미 있으면 무시) */
    addWaitingRoom(state, action) {
      const room = action.payload
      const id = getRoomId(room)
      if (id == null) return
      const list = state.waitingChatRooms ?? []
      if (list.some(c => String(getRoomId(c)) === String(id))) return
      state.waitingChatRooms = [...list, room]
    },
    /** 소켓: 대기열에서 방 1건 제거 */
    removeWaitingRoom(state, action) {
      const chatRoomId = action.payload
      if (chatRoomId == null) return
      state.waitingChatRooms = (state.waitingChatRooms ?? []).filter(c => String(getRoomId(c)) !== String(chatRoomId))
    },
    /** 소켓 BULK: 대기열에서 여러 방 일괄 제거 */
    removeWaitingRooms(state, action) {
      const ids = new Set((Array.isArray(action.payload) ? action.payload : []).map(String).filter(Boolean))
      if (ids.size === 0) return
      state.waitingChatRooms = (state.waitingChatRooms ?? []).filter(c => !ids.has(String(getRoomId(c))))
    },

    /** 현재 방 상세 재조회 트리거 (소켓 상태 변경 시 ChatSection이 구독) */
    incrementCurrentRoomDetailVersion(state) {
      state.currentRoomDetailVersion = (state.currentRoomDetailVersion ?? 0) + 1
    },

    /** pick(상담 시작) 낙관: 대기열/WAITING에서 제거 후 ACTIVE에 추가 + currentRoomDetail 설정 (한 번에) */
    pickRoomToActive(state, action) {
      const chatRoomId = action.payload
      if (chatRoomId == null) return
      const idStr = String(chatRoomId)
      let room =
        (state.waitingChatRooms ?? []).find(c => String(getRoomId(c)) === idStr) ??
        (state.chatListByStatus?.WAITING ?? []).find(c => String(getRoomId(c)) === idStr)
      if (!room) return
      const hadInWaitingList = (state.chatListByStatus?.WAITING ?? []).some(c => String(getRoomId(c)) === idStr)
      room = { ...room, status: 'ACTIVE', agent: createPlaceholderAgent(), startTime: new Date().toISOString() }
      state.waitingChatRooms = (state.waitingChatRooms ?? []).filter(c => String(getRoomId(c)) !== idStr)
      state.chatListByStatus.WAITING = (state.chatListByStatus?.WAITING ?? []).filter(c => String(getRoomId(c)) !== idStr)
      const activeList = state.chatListByStatus?.ACTIVE ?? []
      if (!activeList.some(c => String(getRoomId(c)) === idStr)) {
        state.chatListByStatus.ACTIVE = [...activeList, room]
        if (hadInWaitingList) {
          state.totalElementsByStatus.WAITING = Math.max(0, (state.totalElementsByStatus?.WAITING ?? 1) - 1)
        }
        state.totalElementsByStatus.ACTIVE = (state.totalElementsByStatus?.ACTIVE ?? 0) + 1
      }
      state.chatListByStatus.all = buildAllFromStatus(state.chatListByStatus)
      state.currentRoomDetail = room
    },

    // * ---- 좌측 목록 (API·소켓 델타) ----
    /** 브랜드 비선택 시 탭별 목록·총개수 초기화 (all 페이지/hasMore만 유지) */
    resetLeftMenuLists(state) {
      state.chatListByStatus = { ...INITIAL_CHAT_LIST_BY_STATUS }
      state.totalElementsByStatus = { ...INITIAL_TOTAL_ELEMENTS_BY_STATUS }
      const keepAllPage = state.pageByStatus.all
      const keepAllHasMore = state.hasMoreByStatus.all
      state.pageByStatus = { ...INITIAL_PAGE_BY_STATUS, all: keepAllPage }
      state.hasMoreByStatus = { ...INITIAL_HAS_MORE_BY_STATUS, all: keepAllHasMore }
    },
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
    /** 전체(all) 탭 API 조회 결과로 all 목록·총개수 교체 */
    setAllTabResults(state, action) {
      const { list, total } = action.payload
      state.chatListByStatus.all = Array.isArray(list) ? list : []
      state.totalElementsByStatus.all = typeof total === 'number' ? total : 0
      state.pageByStatus.all = 1
      state.hasMoreByStatus.all = (state.chatListByStatus.all.length || 0) < (state.totalElementsByStatus.all || 0)
    },
    /** 탭별 목록 전체 교체 (낙관적 이동 등 moveChatBetweenStatuses 결과) */
    replaceChatListByStatus(state, action) {
      const payload = action.payload
      if (payload && typeof payload === 'object') state.chatListByStatus = payload
    },
    /** 방이 한 탭→다른 탭으로 이동할 때 from -1, to +1 */
    adjustTotalsForMove(state, action) {
      const { fromStatus, toStatus } = action.payload
      if (!fromStatus || !toStatus) return
      const from = state.totalElementsByStatus[fromStatus] ?? 0
      const to = state.totalElementsByStatus[toStatus] ?? 0
      state.totalElementsByStatus[fromStatus] = Math.max(0, from - 1)
      state.totalElementsByStatus[toStatus] = to + 1
    },
    /** 탭별 total만 부분 덮어쓰기 (낙관적 상담 시작 시 WAITING/ACTIVE 등) */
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
      if (status !== 'all') state.chatListByStatus.all = buildAllFromStatus(state.chatListByStatus)
    },
    /** 특정 탭 목록에 더보기로 추가 */
    appendChatListForStatus(state, action) {
      const { status, items } = action.payload
      if (!status || !Array.isArray(items)) return
      const prev = state.chatListByStatus[status] ?? []
      state.chatListByStatus[status] = [...prev, ...items]
      if (status !== 'all') state.chatListByStatus.all = buildAllFromStatus(state.chatListByStatus)
    },
    /** 해당 탭 더보기 가능 여부 */
    setHasMoreForStatus(state, action) {
      const { status, hasMore } = action.payload
      if (status != null) state.hasMoreByStatus[status] = !!hasMore
    },
    /** 해당 탭 현재 페이지 */
    setPageForStatus(state, action) {
      const { status, page } = action.payload
      if (status != null && typeof page === 'number') state.pageByStatus[status] = page
    },
    /** 소켓 델타: 해당 상태 탭에 방 1건 추가 (이미 있으면 무시) */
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
    /** 소켓 델타: 해당 방을 지정한 상태 탭(들)에서 제거. statuses는 배열(한 개여도 [status]) */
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
    /** 이관 성공 시 해당 방에만 afterAgent/takeOverMemo 등 필드 병합 (후처리·이관 탭 표시용) */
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
    /** NEW_CHAT_MESSAGE 수신 시 좌측 카드 해당 방의 마지막 메시지(미리보기)만 갱신 */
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
    },
    /** 소켓 TAKE_OVER_CHAT_ROOM 수신 시 beforeAgent 저장 (이관 받은 건 From 표시용) */
    setSocketBeforeAgent(state, action) {
      const { chatRoomId, beforeAgent } = action.payload ?? {}
      if (chatRoomId == null) return
      if (!state.socketBeforeAgentByChatRoomId) state.socketBeforeAgentByChatRoomId = {}
      const idStr = String(chatRoomId)
      if (beforeAgent && typeof beforeAgent === 'object') {
        state.socketBeforeAgentByChatRoomId[idStr] = beforeAgent
      } else {
        delete state.socketBeforeAgentByChatRoomId[idStr]
      }
    }
  }
})

export const {
  setConnectionStatus,
  setCurrentChatRoomId,
  setDisplayingChatRoomId,
  setCurrentRoomDetail,
  setChatRoomClosed,
  setAgentId,
  setWorkPlaceId,
  pickRoomToActive,
  addChatMessages,
  addNewMessageFromSocket,
  setActiveChatRooms,
  setWaitingChatRooms,
  addWaitingRoom,
  removeWaitingRoom,
  removeWaitingRooms,
  addLocalMessage,
  removeMessage,
  setInferredKeys,
  addNewMessageRoom,
  clearNewMessageRoom,
  incrementCurrentRoomDetailVersion,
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
  removeRoomFromStatuses,
  mergeRoomPayload,
  updateChatRoomLastMessage,
  setSocketBeforeAgent
} = chatSlice.actions

export default chatSlice.reducer
