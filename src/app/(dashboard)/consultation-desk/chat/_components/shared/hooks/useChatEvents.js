'use client'

import { useCallback, useState } from 'react'

/**
 * 상담데스크(chat) 화면에서 컴포넌트들이 동시에 다루는 "이벤트성 상태"를 한 곳에서 관리
 * - selectedChatRoomId
 * - optimisticChatStartRoomId
 * - closedChatRoomId
 * - holdToggleEvent (id + seq)
 *
 * 목적: page/LeftMenu/ChatSection/ChatCard가 setState/prop drilling 하던 이벤트 상태를 shared로 모으기
 */
export function useChatEvents() {
  const [optimisticChatStartRoomId, setOptimisticChatStartRoomId] = useState(null) // 낙관적 채팅 시작 방 ID
  const [selectedChatRoomId, setSelectedChatRoomId] = useState(null) // 선택된 채팅 방 ID
  const [closedChatRoomId, setClosedChatRoomId] = useState(null) // 종료된 채팅 방 ID
  const [holdToggleEvent, setHoldToggleEvent] = useState({ id: null, seq: 0 }) // 보류 토글 이벤트 (chatRoomId + seq)

  const handleHoldToggled = useCallback(chatRoomId => {
    if (chatRoomId == null) return
    setHoldToggleEvent(prev => ({ id: chatRoomId, seq: (prev?.seq ?? 0) + 1 }))
  }, [])

  const handleHoldToggleHandled = useCallback(() => {
    setHoldToggleEvent(prev => ({ ...prev, id: null }))
  }, [])

  const handleOptimisticChatStartApplied = useCallback(() => {
    setOptimisticChatStartRoomId(null)
  }, [])

  return {
    // state
    optimisticChatStartRoomId,
    selectedChatRoomId,
    closedChatRoomId,
    holdToggleEvent,

    // setters/actions
    setOptimisticChatStartRoomId,
    setSelectedChatRoomId,
    setClosedChatRoomId,
    handleHoldToggled,
    handleHoldToggleHandled,
    handleOptimisticChatStartApplied
  }
}
