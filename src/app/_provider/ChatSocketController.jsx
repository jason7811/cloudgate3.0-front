'use client'

import { useEffect, useCallback } from 'react'
import { useDispatch } from 'react-redux'
import {
  addMessageHandler,
  removeMessageHandler,
  addConnectCallback,
  removeConnectCallback,
  addDisconnectCallback,
  removeDisconnectCallback,
  getStompClient
} from '@/socket'
import {
  isStompFrame,
  isJsonMessage,
  isBrandSubscribeMessage,
  pushNewMessageIfValid
} from '@/socket/chatMessageUtils'
import { setConnectionStatus } from '@/store/chatSlice'
import { store } from '@/store'

/**
 * 채팅 전용 WebSocket 메시지 핸들러
 * - STOMP 프레임/비JSON/브랜드 구독 메시지 제외 후 NEW_CHAT_MESSAGE 처리
 */
export default function ChatSocketController() {
  const dispatch = useDispatch()

  const handleWebSocketMessage = useCallback(
    rawMessage => {
      if (isStompFrame(rawMessage)) return
      if (!isJsonMessage(rawMessage)) return
      try {
        const data = JSON.parse(rawMessage)
        if (isBrandSubscribeMessage(data)) return

        const getState = () => store.getState()

        // changeType NEW_CHAT_MESSAGE는 채팅 페이지 브랜드 구독(handleBrandMessage)에서만 처리 → 중복 방지
        if (data?.changeType === 'NEW_CHAT_MESSAGE') return

        if (data?.code === 0 && data?.data) {
          if (data.data.lastMessageInfo) {
            pushNewMessageIfValid(data.data, getState, dispatch)
            return
          }
          if (Array.isArray(data.data.chatMessages)) {
            data.data.chatMessages.forEach(msg => {
              if (msg?.id && msg?.chatRoomId) {
                pushNewMessageIfValid(
                  { lastMessageInfo: msg, chatRoomId: msg.chatRoomId },
                  getState,
                  dispatch
                )
              }
            })
          }
          return
        }
      } catch (_) {}
    },
    [dispatch]
  )

  const handleConnect = useCallback(() => {
    dispatch(setConnectionStatus(true))
  }, [dispatch])

  const handleDisconnect = useCallback(() => {
    dispatch(setConnectionStatus(false))
  }, [dispatch])

  useEffect(() => {
    addMessageHandler(handleWebSocketMessage)
    addConnectCallback(handleConnect)
    addDisconnectCallback(handleDisconnect)
    if (getStompClient()?.connected) handleConnect()

    return () => {
      removeMessageHandler(handleWebSocketMessage)
      removeConnectCallback(handleConnect)
      removeDisconnectCallback(handleDisconnect)
      dispatch(setConnectionStatus(false))
    }
  }, [handleWebSocketMessage, handleConnect, handleDisconnect, dispatch])

  return null
}
