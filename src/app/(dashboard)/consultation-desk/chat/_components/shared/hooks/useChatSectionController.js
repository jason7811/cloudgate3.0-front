'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import api from '@/api/deskApi'

// -----------------------------------------------------------------------------
// 상수·유틸
// -----------------------------------------------------------------------------

const MESSAGE_LIST_PARAMS = { page: 1, size: 100, ascending: false }

const getListFromRes = res => {
  const raw = res?.data
  const list = raw?.data ?? raw?.content ?? raw ?? []
  return Array.isArray(list) ? list : []
}

const getDetailFromRes = res => {
  const raw = res?.data
  return raw?.data ?? raw ?? null
}

const getBanWordsFromRes = res => {
  const raw = res?.data
  const list = raw?.data ?? raw?.banWords ?? raw?.content ?? (Array.isArray(raw) ? raw : [])
  const arr = Array.isArray(list) ? list.map(w => (typeof w === 'string' ? w : (w?.word ?? w?.name ?? String(w)))) : []
  return arr
}

// -----------------------------------------------------------------------------
// 훅
// -----------------------------------------------------------------------------

/**
 * ChatSection의 상태 처리(메시지/상세/금칙어 fetch, abort, 낙관적 ACTIVE, 보류 이벤트 refresh, resize)를 공유.
 */
export function useChatSectionController({
  chatRoomId,
  optimisticChatStartRoomId,
  holdToggleEvent,
  onOptimisticChatStartApplied,
  roomDetailRefreshTrigger
}) {
  // — State: UI —
  const containerRef = useRef(null)
  const [containerWidth, setContainerWidth] = useState(0)

  // — State: 메시지 —
  const [messages, setMessages] = useState([])
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [messagesError, setMessagesError] = useState(null)

  // — State: 방 상세·금칙어 —
  const [roomDetail, setRoomDetail] = useState(null)
  const [banWords, setBanWords] = useState([])

  // — Derived: 낙관적 수락·유효 상태·채널명 —
  const isOptimisticRoom = useMemo(() => {
    if (optimisticChatStartRoomId == null || chatRoomId == null) return false
    return String(chatRoomId) === String(optimisticChatStartRoomId)
  }, [chatRoomId, optimisticChatStartRoomId])

  const effectiveStatus = useMemo(() => {
    if (!chatRoomId) return ''
    if (isOptimisticRoom) return 'ACTIVE'
    return roomDetail?.status ?? ''
  }, [chatRoomId, isOptimisticRoom, roomDetail?.status])

  const effectiveChannelName = useMemo(() => {
    return roomDetail?.moduleChannel?.channelName?.code ?? roomDetail?.moduleChannel?.channelName ?? ''
  }, [roomDetail])

  // — API: 상세 재조회 (보류/재개 후 Navbar 반영용) —
  const refreshRoomDetail = useCallback(
    async ({ applyOptimistic = false } = {}) => {
      if (!chatRoomId) return null
      const res = await api.chatRoomTab().getChatRoomDetail({ chatRoomId, sendData: {} })
      const detail = getDetailFromRes(res)
      if (applyOptimistic && isOptimisticRoom && detail) {
        setRoomDetail({ ...detail, status: 'ACTIVE' })
      } else {
        setRoomDetail(detail)
      }
      return detail
    },
    [chatRoomId, isOptimisticRoom]
  )

  // — Effect: chatRoomId 변경 시 메시지 목록 —
  useEffect(() => {
    if (!chatRoomId) {
      setMessages([])
      setMessagesError(null)
      setMessagesLoading(false)
      return
    }
    const controller = new AbortController()
    setMessagesLoading(true)
    setMessagesError(null)
    api
      .chatRoomTab()
      .getMessageList({ chatRoomId, sendData: MESSAGE_LIST_PARAMS })
      .then(res => {
        if (controller.signal.aborted) return
        setMessages(getListFromRes(res))
      })
      .catch(err => {
        if (controller.signal.aborted) return
        setMessagesError(err)
        setMessages([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setMessagesLoading(false)
      })
    return () => controller.abort()
  }, [chatRoomId])

  // — Effect: chatRoomId 변경 시 금칙어 —
  useEffect(() => {
    if (!chatRoomId) {
      setBanWords([])
      return
    }
    const controller = new AbortController()
    api
      .chatRoomTab()
      .getBanWords({ chatRoomId, sendData: {} })
      .then(res => {
        if (controller.signal.aborted) return
        setBanWords(getBanWordsFromRes(res))
      })
      .catch(() => {
        if (!controller.signal.aborted) setBanWords([])
      })
    return () => controller.abort()
  }, [chatRoomId])

  // — Effect: chatRoomId 변경 시 방 상세 초기 조회 —
  useEffect(() => {
    if (!chatRoomId) {
      setRoomDetail(null)
      return
    }
    const controller = new AbortController()
    api
      .chatRoomTab()
      .getChatRoomDetail({ chatRoomId, sendData: {} })
      .then(res => {
        if (controller.signal.aborted) return
        const detail = getDetailFromRes(res)
        if (isOptimisticRoom) {
          setRoomDetail(detail ? { ...detail, status: 'ACTIVE' } : null)
          onOptimisticChatStartApplied?.()
        } else {
          setRoomDetail(detail)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setRoomDetail(null)
      })
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatRoomId])

  // — Effect: pick 직후 상세 1회 재조회 (roomDetailRefreshTrigger) —
  useEffect(() => {
    if (!chatRoomId || !roomDetailRefreshTrigger) return
    const controller = new AbortController()
    api
      .chatRoomTab()
      .getChatRoomDetail({ chatRoomId, sendData: {} })
      .then(res => {
        if (controller.signal.aborted) return
        const detail = getDetailFromRes(res)
        setRoomDetail(detail ? { ...detail, status: 'ACTIVE' } : detail)
        onOptimisticChatStartApplied?.()
      })
      .catch(() => {
        if (!controller.signal.aborted) setRoomDetail(null)
      })
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomDetailRefreshTrigger])

  // — Effect: 왼쪽 카드에서 보류/재개 시 현재 방이면 상세 재조회 —
  useEffect(() => {
    const toggledId = holdToggleEvent?.id
    if (!chatRoomId || !toggledId || String(toggledId) !== String(chatRoomId)) return
    const controller = new AbortController()
    api
      .chatRoomTab()
      .getChatRoomDetail({ chatRoomId, sendData: {} })
      .then(res => {
        if (controller.signal.aborted) return
        const detail = getDetailFromRes(res)
        if (detail) setRoomDetail(detail)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [holdToggleEvent?.seq, chatRoomId])

  // — Effect: 채팅 영역 가로 사이즈 (Navbar 버튼 개수용) —
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) setContainerWidth(containerRef.current.offsetWidth)
    }
    updateWidth()
    const resizeObserver = new ResizeObserver(updateWidth)
    if (containerRef.current) resizeObserver.observe(containerRef.current)
    return () => resizeObserver.disconnect()
  }, [])

  // — Handler: 입력창에서 보류/재개 API 성공 후 상세 재조회 —
  const handleHoldSuccess = useCallback(async () => {
    try {
      await refreshRoomDetail()
    } catch {
      // ignore
    }
  }, [refreshRoomDetail])

  // — Return —
  return {
    containerRef,
    containerWidth,
    messages,
    messagesLoading,
    messagesError,
    roomDetail,
    setRoomDetail,
    banWords,
    effectiveChannelName,
    effectiveStatus,
    refreshRoomDetail,
    handleHoldSuccess
  }
}
