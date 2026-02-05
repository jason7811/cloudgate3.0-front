'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import api from '@/api/deskApi'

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

/**
 * ChatSection의 동시 상태 처리(메시지/상세/금칙어 fetch, abort, optimistic ACTIVE, hold 이벤트 refresh, resize observer)를 shared로 이동.
 */
export function useChatSectionController({
  chatRoomId,
  optimisticChatStartRoomId,
  holdToggleEvent,
  onOptimisticChatStartApplied
}) {
  const containerRef = useRef(null)
  const [containerWidth, setContainerWidth] = useState(0)

  const [messages, setMessages] = useState([])
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [messagesError, setMessagesError] = useState(null)

  const [roomDetail, setRoomDetail] = useState(null)
  const [banWords, setBanWords] = useState([])

  // Navbar에서 상담 수락 직후: 서버가 아직 WAITING을 줄 수 있어서, 이 방은 "낙관적으로 ACTIVE"로 간주
  const isOptimisticRoom = useMemo(() => {
    if (optimisticChatStartRoomId == null || chatRoomId == null) return false
    return String(chatRoomId) === String(optimisticChatStartRoomId)
  }, [chatRoomId, optimisticChatStartRoomId])

  // ChatInputField/Navbar에 넘길 상태. 낙관 수락 중이면 ACTIVE, 아니면 roomDetail 기준
  const effectiveStatus = useMemo(() => {
    if (!chatRoomId) return ''
    if (isOptimisticRoom) return 'ACTIVE'
    return roomDetail?.status ?? ''
  }, [chatRoomId, isOptimisticRoom, roomDetail?.status])

  // 채널명 (이모지 버튼 활성화 등에 사용)
  const effectiveChannelName = useMemo(() => {
    return roomDetail?.moduleChannel?.channelName?.code ?? roomDetail?.moduleChannel?.channelName ?? ''
  }, [roomDetail])

  // 상세 재조회 (보류/재개 성공 후 Navbar 반영용). applyOptimistic: true면 낙관 방일 때 status를 ACTIVE로 덮어씀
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

  // chatRoomId 변경 시: 메시지 리스트 조회 API 호출
  // AbortController: 방을 빠르게 바꿀 때 이전 요청 응답이 늦게 오는 경우에, 그걸로 state 덮어쓰지 않도록 이전 요청 무시하는 컨트롤러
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

  // chatRoomId 변경 시: 금칙어 리스트 조회 API 호출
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

  // chatRoomId 변경 시: 채팅방 상세 데이터 조회 API 호출 (+ optimistic ACTIVE 반영/플래그 해제)
  // 채팅방 상단바에 들어갈 정보 세팅을 위한 상세 데이터 조회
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

  // 보류/재개 토글 이벤트: 왼쪽 카드(ChatCard)에서 보류/재개한 경우.
  // ChatSection은 API를 안 부르므로 holdToggleEvent 구독해서 현재 방이면 상세 API 호출 → ChatNavbar에 반영
  useEffect(() => {
    const toggledId = holdToggleEvent?.id
    if (!chatRoomId || !toggledId) return
    if (String(toggledId) !== String(chatRoomId)) return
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

  // 채팅 영역 가로 사이즈 추적용
  // ChatNavbar에 노출되는 버튼 개수 변경 위함
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) setContainerWidth(containerRef.current.offsetWidth)
    }
    updateWidth()
    const resizeObserver = new ResizeObserver(updateWidth)
    if (containerRef.current) resizeObserver.observe(containerRef.current)
    return () => resizeObserver.disconnect()
  }, [])

  // 입력창(ChatInputField)에서 보류/재개 버튼으로 API 성공했을 때만 호출.
  // 여기서는 직접 API 치니까 성공 직후 상세 재조회 → ChatNavbar 반영 (왼쪽 카드에서 할 때는 위 holdToggleEvent effect가 담당)
  const handleHoldSuccess = useCallback(async () => {
    try {
      await refreshRoomDetail()
    } catch {
      // ignore
    }
  }, [refreshRoomDetail])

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
