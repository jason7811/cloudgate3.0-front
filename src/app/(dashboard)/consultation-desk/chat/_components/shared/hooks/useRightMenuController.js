'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export const RIGHT_MENU_VIEW = Object.freeze({
  CUSTOMER_INFO: 'CUSTOMER_INFO', // 고객 정보
  ORDER_INFO: 'ORDER_INFO', // 주문 정보
  PRODUCT_SEARCH: 'PRODUCT_SEARCH', // 상품 검색
  PRODUCT_DETAIL: 'PRODUCT_DETAIL', // 상품 상세
  AI_FAQ_ASSISTANT: 'AI_FAQ_ASSISTANT', // AI FAQ 어시스턴트
  COUNSEL_TEMPLATE: 'COUNSEL_TEMPLATE', // 상담 템플릿
  PERSONAL_TEMPLATE: 'PERSONAL_TEMPLATE', // 개인 템플릿
  COUNSEL_HISTORY: 'COUNSEL_HISTORY', // 상담 내역
  COUNSEL_NOTE: 'COUNSEL_NOTE' // 상담 기록 입력
})

const RightMenuControllerContext = createContext(null)

/**
 * RightMenu 패널에서 사용할 상태/이벤트 컨트롤러
 * - ChatNavbar에서 메뉴 클릭 → openView(view, payload)
 * - RightMenu 패널은 selectedView/actionSeq/payload를 구독해 렌더링 전환
 * - roomDetail: 현재 선택된 채팅방 상세 (operation/ticket 새 창 등에서 brandId, displayId 사용)
 * - selectedFromTabValue: 현재 채팅방이 선택된 탭 (전체 탭인지 확인용)
 */
export function RightMenuControllerProvider({
  chatRoomId = null,
  roomDetail = null,
  selectedFromTabValue = null,
  children
}) {
  const [selectedView, setSelectedView] = useState(null)
  const [payload, setPayload] = useState(null)
  const [actionSeq, setActionSeq] = useState(0)
  // 고객 정보 > 부가 정보 칩 선택 상태 (채팅방별로 보관)
  const [customerExtraInfoSelectedByRoom, setCustomerExtraInfoSelectedByRoom] = useState({})
  // 템플릿 메시지 이벤트 (채팅방별로 보관)
  const [templateMessageByRoom, setTemplateMessageByRoom] = useState({})
  // FAQ 어시스턴트 검색 모드 (인풋 필드 아이콘 on/off, 메시지별 돋보기 노출)
  const [faqSearchMode, setFaqSearchMode] = useState(false)

  const roomKey = useMemo(() => {
    // chatRoomId가 없을 때도 UI 상태를 유지할 수 있게 별도 키 사용
    return chatRoomId == null ? '__NO_CHAT_ROOM__' : String(chatRoomId)
  }, [chatRoomId])

  // ChatSection에서 선택된 채팅방이 바뀌면 오른쪽 메뉴는 고객 정보로 초기화
  useEffect(() => {
    setSelectedView(RIGHT_MENU_VIEW.CUSTOMER_INFO)
    setPayload(null)
  }, [chatRoomId])

  const customerExtraInfoSelected = useMemo(() => {
    const arr = customerExtraInfoSelectedByRoom?.[roomKey]
    return Array.isArray(arr) ? arr : []
  }, [customerExtraInfoSelectedByRoom, roomKey])

  const openView = useCallback((view, nextPayload = null) => {
    setSelectedView(view ?? null)
    setPayload(nextPayload)
    setActionSeq(s => s + 1) // 같은 view 재클릭도 감지 가능
  }, [])

  const clearView = useCallback(() => {
    setSelectedView(null)
    setPayload(null)
    setActionSeq(s => s + 1)
  }, [])

  // 현재 채팅방(roomKey)에 대한 선택 상태 설정
  const setCustomerExtraInfoSelected = useCallback(
    next => {
      setCustomerExtraInfoSelectedByRoom(prev => {
        const current = Array.isArray(prev?.[roomKey]) ? prev[roomKey] : []
        const resolved = typeof next === 'function' ? next(current) : next
        const normalized = Array.isArray(resolved) ? resolved : []
        return { ...(prev ?? {}), [roomKey]: normalized }
      })
    },
    [roomKey]
  )

  const toggleCustomerExtraInfoChip = useCallback(
    chipKey => {
      if (!chipKey) return
      setCustomerExtraInfoSelected(curr => {
        const has = curr.includes(chipKey)
        return has ? curr.filter(k => k !== chipKey) : [...curr, chipKey]
      })
    },
    [setCustomerExtraInfoSelected]
  )

  // 저장/초기 로딩 등을 위해 채팅방 지정으로 get/set도 제공
  const getCustomerExtraInfoSelectedForRoom = useCallback(
    targetChatRoomId => {
      const k = targetChatRoomId == null ? '__NO_CHAT_ROOM__' : String(targetChatRoomId)
      const arr = customerExtraInfoSelectedByRoom?.[k]
      return Array.isArray(arr) ? arr : []
    },
    [customerExtraInfoSelectedByRoom]
  )

  const setCustomerExtraInfoSelectedForRoom = useCallback((targetChatRoomId, next) => {
    const k = targetChatRoomId == null ? '__NO_CHAT_ROOM__' : String(targetChatRoomId)
    setCustomerExtraInfoSelectedByRoom(prev => {
      const current = Array.isArray(prev?.[k]) ? prev[k] : []
      const resolved = typeof next === 'function' ? next(current) : next
      const normalized = Array.isArray(resolved) ? resolved : []
      return { ...(prev ?? {}), [k]: normalized }
    })
  }, [])

  // 템플릿 메시지 설정 (채팅방별)
  const templateMessage = useMemo(() => {
    return templateMessageByRoom?.[roomKey] ?? null
  }, [templateMessageByRoom, roomKey])

  const setTemplateMessage = useCallback(
    (messageText, action = 'set') => {
      // action: 'set' (인풋에 설정) 또는 'send' (즉시 전송)
      setTemplateMessageByRoom(prev => ({
        ...(prev ?? {}),
        [roomKey]: { text: messageText, action, timestamp: Date.now() }
      }))
    },
    [roomKey]
  )

  const clearTemplateMessage = useCallback(() => {
    setTemplateMessageByRoom(prev => {
      const next = { ...(prev ?? {}) }
      delete next[roomKey]
      return next
    })
  }, [roomKey])

  const toggleFaqSearchMode = useCallback(() => {
    setFaqSearchMode(prev => !prev)
  }, [])

  const value = useMemo(() => {
    return {
      chatRoomId,
      roomDetail,
      selectedFromTabValue,
      selectedView,
      payload,
      actionSeq,
      openView,
      clearView,
      // customer info chips
      customerExtraInfoSelected,
      setCustomerExtraInfoSelected,
      toggleCustomerExtraInfoChip,
      getCustomerExtraInfoSelectedForRoom,
      setCustomerExtraInfoSelectedForRoom,
      // template message
      templateMessage,
      setTemplateMessage,
      clearTemplateMessage,
      // FAQ search mode (message list magnifying glass)
      faqSearchMode,
      setFaqSearchMode,
      toggleFaqSearchMode
    }
  }, [
    chatRoomId,
    roomDetail,
    selectedFromTabValue,
    selectedView,
    payload,
    actionSeq,
    openView,
    clearView,
    customerExtraInfoSelected,
    setCustomerExtraInfoSelected,
    toggleCustomerExtraInfoChip,
    getCustomerExtraInfoSelectedForRoom,
    setCustomerExtraInfoSelectedForRoom,
    templateMessage,
    setTemplateMessage,
    clearTemplateMessage,
    faqSearchMode,
    setFaqSearchMode,
    toggleFaqSearchMode
  ])

  return <RightMenuControllerContext.Provider value={value}>{children}</RightMenuControllerContext.Provider>
}

/**
 * Provider가 없더라도 페이지가 죽지 않게 기본값을 제공한다.
 * (RightMenu 미연결 화면에서의 안전장치)
 */
export function useRightMenuController() {
  const ctx = useContext(RightMenuControllerContext)

  const fallback = useMemo(() => {
    const noop = () => {}
    return {
      chatRoomId: null,
      roomDetail: null,
      selectedFromTabValue: null,
      selectedView: null,
      payload: null,
      actionSeq: 0,
      openView: noop,
      clearView: noop,
      customerExtraInfoSelected: [],
      setCustomerExtraInfoSelected: noop,
      toggleCustomerExtraInfoChip: noop,
      getCustomerExtraInfoSelectedForRoom: () => [],
      setCustomerExtraInfoSelectedForRoom: noop,
      templateMessage: null,
      setTemplateMessage: noop,
      clearTemplateMessage: noop,
      faqSearchMode: false,
      setFaqSearchMode: noop,
      toggleFaqSearchMode: noop
    }
  }, [])

  return ctx ?? fallback
}
