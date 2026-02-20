/**
 * 채팅 소켓/메시지 상태 (STOMP 연동 문서 기준)
 * - 연결 상태, 현재 채팅방, 메시지 목록, 중복 방지용 messageIdList
 */
import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  isConnected: false,
  currentChatRoomId: null,
  displayingChatRoomId: null,
  currentChat: {
    chatRoomId: null,
    chat: []
  },
  messageIdList: [],
  agentId: null,
  workPlaceId: null,
  isChatRoomClosed: false,
  activeChatRooms: [],
  waitingChatRooms: [],
  /** KEYBOARD_TYPING_SENSOR 수신 시 { chatRoomId, ... } */
  typing: null,
  /** COMPLETE_AI_INFERENCE 수신 시 추론 결과 키 등 */
  inferredKeys: null,
  /** NEW_CHAT_MESSAGE 수신 시 좌측 카드 뱃지용 (현재 열린 방 제외) { [chatRoomId]: true } */
  newMessageRoomIds: {}
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setConnectionStatus(state, action) {
      state.isConnected = !!action.payload
    },
    setCurrentChatRoomId(state, action) {
      state.currentChatRoomId = action.payload
    },
    setDisplayingChatRoomId(state, action) {
      state.displayingChatRoomId = action.payload
    },
    setChatRoomClosed(state, action) {
      state.isChatRoomClosed = !!action.payload
    },
    setAgentId(state, action) {
      state.agentId = action.payload
    },
    setWorkPlaceId(state, action) {
      state.workPlaceId = action.payload
    },

    /** 초기 로드 메시지 설정 (API 조회 후) */
    addChatMessages(state, action) {
      const { chatRoomId, messages } = action.payload
      if (chatRoomId == null || !Array.isArray(messages)) return
      state.currentChat = { chatRoomId, chat: messages }
      state.messageIdList = [...new Set([...state.messageIdList, ...messages.map(m => m.id).filter(Boolean)])]
    },
    /** 소켓으로 수신한 새 메시지 1건 추가 (중복 제외, 현재 표시 중인 방만) */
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
    setActiveChatRooms(state, action) {
      state.activeChatRooms = action.payload ?? []
    },
    setWaitingChatRooms(state, action) {
      state.waitingChatRooms = action.payload ?? []
    },
    /** 전송 실패 등 로컬 메시지 추가 (sendStatus: 'failed' 등). temp id는 messageIdList에 넣지 않음 */
    addLocalMessage(state, action) {
      const { chatRoomId, message } = action.payload
      if (chatRoomId == null || !message) return
      const roomStr = String(chatRoomId)
      if (state.currentChat.chatRoomId == null || String(state.currentChat.chatRoomId) !== roomStr) return
      state.currentChat.chat.push(message)
      const id = message.id
      if (id && typeof id === 'string' && !id.startsWith('temp-')) {
        state.messageIdList.push(id)
      }
    },
    /** 메시지 1건 제거 (재전송 시 삭제 또는 실패 메시지 삭제용) */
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
    /** COMPLETE_AI_INFERENCE: AI 추론 완료 데이터 */
    setInferredKeys(state, action) {
      state.inferredKeys = action.payload ?? null
    },
    /** NEW_CHAT_MESSAGE 수신 시 해당 방 뱃지 표시 (좌측 카드용) */
    addNewMessageRoom(state, action) {
      const id = action.payload != null ? String(action.payload) : null
      if (!id) return
      if (!state.newMessageRoomIds) state.newMessageRoomIds = {}
      state.newMessageRoomIds[id] = true
    },
    /** 카드 클릭 등으로 해당 방 뱃지 해제 */
    clearNewMessageRoom(state, action) {
      const id = action.payload != null ? String(action.payload) : null
      if (!id || !state.newMessageRoomIds) return
      delete state.newMessageRoomIds[id]
    }
  }
})

export const {
  setConnectionStatus,
  setCurrentChatRoomId,
  setDisplayingChatRoomId,
  setChatRoomClosed,
  setAgentId,
  setWorkPlaceId,
  addChatMessages,
  addNewMessageFromSocket,
  setActiveChatRooms,
  setWaitingChatRooms,
  addLocalMessage,
  removeMessage,
  setInferredKeys,
  addNewMessageRoom,
  clearNewMessageRoom
} = chatSlice.actions

export default chatSlice.reducer
