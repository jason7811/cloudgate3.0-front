'use client'

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'

export const RIGHT_MENU_VIEW = Object.freeze({
  CUSTOMER_INFO: 'CUSTOMER_INFO', // 고객 정보
  ORDER_INFO: 'ORDER_INFO', // 주문 정보
  PRODUCT_SEARCH: 'PRODUCT_SEARCH', // 상품 검색
  AI_FAQ_ASSISTANT: 'AI_FAQ_ASSISTANT', // AI FAQ 어시스턴트
  COUNSEL_TEMPLATE: 'COUNSEL_TEMPLATE', // 상담 템플릿
  PERSONAL_TEMPLATE: 'PERSONAL_TEMPLATE', // 개인 템플릿
  COUNSEL_HISTORY: 'COUNSEL_HISTORY' // 상담 내역
})

const RightMenuControllerContext = createContext(null)

/**
 * RightMenu 패널에서 사용할 상태/이벤트 컨트롤러
 * - ChatNavbar에서 메뉴 클릭 → openView(view, payload)
 * - RightMenu 패널은 selectedView/actionSeq/payload를 구독해 렌더링 전환
 */
export function RightMenuControllerProvider({ chatRoomId = null, children }) {
  const [selectedView, setSelectedView] = useState(null)
  const [payload, setPayload] = useState(null)
  const [actionSeq, setActionSeq] = useState(0)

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

  const value = useMemo(() => {
    return {
      chatRoomId,
      selectedView,
      payload,
      actionSeq,
      openView,
      clearView
    }
  }, [chatRoomId, selectedView, payload, actionSeq, openView, clearView])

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
    return { chatRoomId: null, selectedView: null, payload: null, actionSeq: 0, openView: noop, clearView: noop }
  }, [])

  return ctx ?? fallback
}
