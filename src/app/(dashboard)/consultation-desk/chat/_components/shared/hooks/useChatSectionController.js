'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import api from '@/api/deskApi'
import { addChatMessages, setCurrentRoomDetail } from '@/store/chatSlice'
import { getListFromRes, getDetailFromRes, getBanWordsFromRes } from '../utils/apiResponseUtils'

const MESSAGE_LIST_PARAMS = { page: 1, size: 100, ascending: false }

/**
 * ChatSection의 상태 처리(메시지/상세/금칙어 fetch, abort, 낙관적 ACTIVE, 보류 이벤트 refresh, resize)를 공유.
 */
export function useChatSectionController({
  chatRoomId,
  optimisticChatStartRoomId,
  holdToggleEvent,
  onOptimisticChatStartApplied
}) {
  const dispatch = useDispatch()
  const reduxCurrentChat = useSelector(state => state.chat?.currentChat)
  const displayingChatRoomId = useSelector(state => state.chat?.displayingChatRoomId)
  const currentRoomDetailFromRedux = useSelector(state => state.chat?.currentRoomDetail)
  const currentRoomDetailVersion = useSelector(state => state.chat?.currentRoomDetailVersion ?? 0)

  /** 표시 중인 방과 일치할 때만 Redux currentRoomDetail 사용 */
  const roomDetail = useMemo(() => {
    if (chatRoomId == null || displayingChatRoomId == null) return null
    return String(chatRoomId) === String(displayingChatRoomId) ? currentRoomDetailFromRedux ?? null : null
  }, [chatRoomId, displayingChatRoomId, currentRoomDetailFromRedux])

  const containerRef = useRef(null)
  const [containerWidth, setContainerWidth] = useState(0)
  const [messages, setMessages] = useState([])
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [messagesError, setMessagesError] = useState(null)
  const [banWords, setBanWords] = useState([])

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

  const refreshRoomDetail = useCallback(
    async ({ applyOptimistic = false } = {}) => {
      if (!chatRoomId) return null
      const res = await api.chatRoomTab().getChatRoomDetail({ chatRoomId, sendData: {} })
      const detail = getDetailFromRes(res)
      const toSet = applyOptimistic && isOptimisticRoom && detail ? { ...detail, status: 'ACTIVE' } : detail
      dispatch(setCurrentRoomDetail(toSet))
      return detail
    },
    [chatRoomId, isOptimisticRoom, dispatch]
  )

  /** Redux currentRoomDetail 갱신 (상위에서 닫기 등으로 status만 바꿀 때 사용) */
  const setRoomDetail = useCallback(
    valueOrFn => {
      const next = typeof valueOrFn === 'function' ? valueOrFn(currentRoomDetailFromRedux) : valueOrFn
      dispatch(setCurrentRoomDetail(next))
    },
    [dispatch, currentRoomDetailFromRedux]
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
        const list = getListFromRes(res, true)
        setMessages(list)
        dispatch(addChatMessages({ chatRoomId, messages: list }))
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
  }, [chatRoomId, dispatch])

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

  // — Effect: chatRoomId 변경 시 방 상세 초기 조회 → Redux 반영 —
  useEffect(() => {
    if (!chatRoomId) return
    const controller = new AbortController()
    api
      .chatRoomTab()
      .getChatRoomDetail({ chatRoomId, sendData: {} })
      .then(res => {
        if (controller.signal.aborted) return
        const detail = getDetailFromRes(res)
        const toSet = isOptimisticRoom && detail ? { ...detail, status: 'ACTIVE' } : detail
        dispatch(setCurrentRoomDetail(toSet))
        if (isOptimisticRoom) onOptimisticChatStartApplied?.()
      })
      .catch(() => {
        if (!controller.signal.aborted) dispatch(setCurrentRoomDetail(null))
      })
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatRoomId])

  // — Effect: 상세 재조회 (Redux currentRoomDetailVersion 증가 시) —
  useEffect(() => {
    if (!chatRoomId || currentRoomDetailVersion <= 0) return
    const controller = new AbortController()
    api
      .chatRoomTab()
      .getChatRoomDetail({ chatRoomId, sendData: {} })
      .then(res => {
        if (controller.signal.aborted) return
        const detail = getDetailFromRes(res)
        dispatch(setCurrentRoomDetail(detail))
        onOptimisticChatStartApplied?.()
      })
      .catch(() => {
        if (!controller.signal.aborted) dispatch(setCurrentRoomDetail(null))
      })
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRoomDetailVersion])

  // — Effect: 보류/재개 시 현재 방 상세 재조회 → Redux 반영 —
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
        if (detail) dispatch(setCurrentRoomDetail(detail))
      })
      .catch(() => {})
    return () => controller.abort()
  }, [holdToggleEvent?.seq, chatRoomId, dispatch])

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

  // — 표시용 메시지: 현재 방이 Redux와 일치하면 Redux(소켓 반영), 아니면 로컬
  const displayMessages = useMemo(() => {
    if (reduxCurrentChat?.chatRoomId != null && String(reduxCurrentChat.chatRoomId) === String(chatRoomId)) {
      return reduxCurrentChat.chat ?? []
    }
    return messages
  }, [chatRoomId, reduxCurrentChat?.chatRoomId, reduxCurrentChat?.chat, messages])

  // — Return —
  return {
    containerRef,
    containerWidth,
    messages: displayMessages,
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
