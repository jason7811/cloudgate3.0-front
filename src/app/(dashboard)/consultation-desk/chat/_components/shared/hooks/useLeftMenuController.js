'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import api from '@/api/deskApi'
import {
  mapChatToListItem,
  formatDateToYYYYMMDD,
  getDefaultDateRange,
  performSearch,
  filterByDateRange,
  filterByStatusFilter,
  FILTER_MENU_OPTIONS,
  FILTER_ID_TO_STATUS,
  MAIN_API_STATUS,
  PAGE_SIZE,
  SUMMARY_API_STATUS_MAP,
  ALL_TAB_STATUSES,
  ALL_TAB_PAGE_SIZE,
  SEARCH_TYPE_MAP,
  INITIAL_CHAT_LIST_BY_STATUS,
  INITIAL_TOTAL_ELEMENTS_BY_STATUS,
  INITIAL_PAGE_BY_STATUS,
  INITIAL_HAS_MORE_BY_STATUS,
  INITIAL_LOADING_MORE_BY_STATUS,
  STATUS_TAB_ITEMS,
  getListFromRes,
  getTotalFromRes,
  buildAllFromStatus,
  createPlaceholderAgent,
  moveChatBetweenStatuses,
  adjustTotalsForMove,
  getAllTabStatusesFromFilter,
  getRoomId
} from '@/app/(dashboard)/consultation-desk/chat/_components/shared'
import { useLeftMenuDelta } from './useLeftMenuDelta'

/**
 * LeftMenu 상태 처리(목록 fetch/abort, 페이지네이션, 낙관적 업데이트, 카운트/필터)를 공유.
 */
export function useLeftMenuController({
  optimisticChatStartRoomId,
  closedChatRoomId,
  holdToggleEvent,
  onClosedChatRoomHandled,
  onHoldToggleHandled,
  takeOverChatRoomId,
  onTakeOverHandled,
  allTabRefreshTrigger = 0,
  leftMenuApplyDeltaRef = null,
  waitingChats = []
}) {
  // — State: 목록·로딩·페이지네이션 —
  const [brandSelectValue, setBrandSelectValue] = useState([])
  const [chatListByStatus, setChatListByStatus] = useState(INITIAL_CHAT_LIST_BY_STATUS)
  const [totalElementsByStatus, setTotalElementsByStatus] = useState(INITIAL_TOTAL_ELEMENTS_BY_STATUS)

  // 델타 업데이트 함수 제공
  const deltaRef = useLeftMenuDelta({ setChatListByStatus, setTotalElementsByStatus })
  useEffect(() => {
    if (leftMenuApplyDeltaRef) {
      leftMenuApplyDeltaRef.current = deltaRef.current
    }
  }, [leftMenuApplyDeltaRef, deltaRef])
  const [loadingByStatus, setLoadingByStatus] = useState({})
  const [errorByStatus, setErrorByStatus] = useState({})
  const [pageByStatus, setPageByStatus] = useState(INITIAL_PAGE_BY_STATUS)
  const [hasMoreByStatus, setHasMoreByStatus] = useState(INITIAL_HAS_MORE_BY_STATUS)
  const [loadingMoreByStatus, setLoadingMoreByStatus] = useState(INITIAL_LOADING_MORE_BY_STATUS)

  // — State: 탭·검색·필터·날짜 —
  const [statusTabValue, setStatusTabValue] = useState('all')
  const [searchFilterSelectValue, setSearchFilterSelectValue] = useState('name')
  const [searchValue, setSearchValue] = useState('')
  const searchInputRef = useRef(null)
  const [startDateRange, setStartDateRange] = useState(() => getDefaultDateRange().start)
  const [endDateRange, setEndDateRange] = useState(() => getDefaultDateRange().end)
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const datePickerRef = useRef(null)
  const [filterMenuAnchorEl, setFilterMenuAnchorEl] = useState(null)
  const isFilterMenuOpen = Boolean(filterMenuAnchorEl)
  const [filterSelectValue, setFilterSelectValue] = useState(() => FILTER_MENU_OPTIONS.map(option => String(option.id)))
  const [newMessageStatus, setNewMessageStatus] = useState({})

  const brandIds = useMemo(
    () => (Array.isArray(brandSelectValue) ? brandSelectValue.map(String) : []),
    [brandSelectValue]
  )

  // WAITING 탭: API 목록 + 소켓(INCOMING_CHAT_ROOM)으로 추가된 대기열 실시간 반영
  const chatListByStatusMerged = useMemo(() => {
    const apiWaiting = chatListByStatus.WAITING ?? []
    const apiIds = new Set(apiWaiting.map(c => String(getRoomId(c))))
    const fromSocket = (Array.isArray(waitingChats) ? waitingChats : []).filter(w => !apiIds.has(String(getRoomId(w))))
    return { ...chatListByStatus, WAITING: [...apiWaiting, ...fromSocket] }
  }, [chatListByStatus, waitingChats])

  // — Effect: 브랜드 변경 시 채팅 목록 전체 재조회 —
  useEffect(() => {
    if (brandIds.length === 0) {
      setChatListByStatus(INITIAL_CHAT_LIST_BY_STATUS)
      setTotalElementsByStatus(INITIAL_TOTAL_ELEMENTS_BY_STATUS)
      setLoadingByStatus({})
      setErrorByStatus({})
      return
    }

    const brandIdsStr = brandIds.join(',')
    const mainParams = { brandIds: brandIdsStr, isAll: false, isPage: true, page: 1, size: PAGE_SIZE }
    const summaryParams = { brandIds: brandIdsStr, page: 1, size: PAGE_SIZE }
    const abortController = new AbortController()

    const runFetches = async () => {
      const newLoading = {}
      MAIN_API_STATUS.forEach(s => {
        newLoading[s] = true
      })
      newLoading.SUMMARY_WAITING = true
      newLoading.COMPLETED = true
      setLoadingByStatus(prev => ({ ...prev, ...newLoading }))
      setErrorByStatus({})

      const results = { ...INITIAL_CHAT_LIST_BY_STATUS }
      const totalElements = { ...INITIAL_TOTAL_ELEMENTS_BY_STATUS }

      await Promise.all(
        MAIN_API_STATUS.map(async status => {
          try {
            const res = await api.chatRoomList().getChatRoomListByStatus({
              sendData: { ...mainParams, statuses: status }
            })
            const list = getListFromRes(res)
            // Main API 응답 데이터의 status를 요청한 상태값으로 강제 설정
            // (API가 다른 status를 반환할 수 있으므로 명시적으로 설정)
            results[status] = list.map(item => ({ ...item, status }))
            totalElements[status] = getTotalFromRes(res, results[status].length)
          } catch (err) {
            if (err.name !== 'AbortError') setErrorByStatus(prev => ({ ...prev, [status]: err }))
            results[status] = []
            totalElements[status] = 0
          } finally {
            setLoadingByStatus(prev => ({ ...prev, [status]: false }))
          }
        })
      )

      for (const [resultKey, apiStatus] of Object.entries(SUMMARY_API_STATUS_MAP)) {
        try {
          const res = await api.chatRoomList().getSummaryChatRoomListByStatus({
            sendData: { ...summaryParams, status: apiStatus }
          })
          const list = getListFromRes(res, true)
          // Summary API 응답 데이터의 status를 UI 상태값으로 강제 설정
          // (API가 다른 status를 반환할 수 있으므로 명시적으로 설정)
          results[resultKey] = list.map(item => ({ ...item, status: resultKey }))
          totalElements[resultKey] = getTotalFromRes(res, results[resultKey].length)
        } catch (err) {
          if (err.name !== 'AbortError') setErrorByStatus(prev => ({ ...prev, [resultKey]: err }))
          results[resultKey] = []
          totalElements[resultKey] = 0
        } finally {
          setLoadingByStatus(prev => ({ ...prev, [resultKey]: false }))
        }
      }

      // 전체(all) 탭은 별도 effect에서 조회하므로, 기존 all 데이터 덮어쓰지 않음
      if (!abortController.signal.aborted) {
        setChatListByStatus(prev => ({ ...results, all: prev.all }))
        setTotalElementsByStatus(prev => ({ ...totalElements, all: prev.all }))
        setPageByStatus(prev => ({ ...INITIAL_PAGE_BY_STATUS, all: prev.all }))
        setHasMoreByStatus(prev => {
          const next = Object.fromEntries(
            Object.keys(INITIAL_HAS_MORE_BY_STATUS).map(key => [
              key,
              (results[key] ?? []).length < (totalElements[key] ?? 0)
            ])
          )
          return { ...next, all: prev.all }
        })
      }
    }

    runFetches()
    return () => abortController.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandIds.join(',')])

  // — Effect: 전체 탭용 for-operation API (날짜·필터·검색 변경 시 재호출) —
  useEffect(() => {
    if (brandIds.length === 0) return
    const brandIdsStr = brandIds.join(',')
    const abortController = new AbortController()
    setLoadingByStatus(prev => ({ ...prev, all: true }))
    const statuses = getAllTabStatusesFromFilter(filterSelectValue)
    const searchType = SEARCH_TYPE_MAP[searchFilterSelectValue] ?? 'NAME'
    api
      .chatRoomList()
      .getChatRoomListByStatus({
        sendData: {
          brandIds: brandIdsStr,
          statuses,
          searchType,
          keyword: searchValue ?? '',
          startDate: formatDateToYYYYMMDD(startDateRange),
          endDate: formatDateToYYYYMMDD(endDateRange),
          page: 1,
          size: ALL_TAB_PAGE_SIZE,
          isAll: true,
          isPage: true
        }
      })
      .then(res => {
        if (abortController.signal.aborted) return
        const list = getListFromRes(res)
        const total = getTotalFromRes(res, list.length)
        setChatListByStatus(prev => ({ ...prev, all: list }))
        setTotalElementsByStatus(prev => ({ ...prev, all: total }))
        setPageByStatus(prev => ({ ...prev, all: 1 }))
        setHasMoreByStatus(prev => ({ ...prev, all: list.length < total }))
      })
      .catch(err => {
        if (!abortController.signal.aborted) setErrorByStatus(prev => ({ ...prev, all: err }))
      })
      .finally(() => {
        if (!abortController.signal.aborted) setLoadingByStatus(prev => ({ ...prev, all: false }))
      })
    return () => abortController.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    brandIds.join(','),
    formatDateToYYYYMMDD(startDateRange),
    formatDateToYYYYMMDD(endDateRange),
    Array.isArray(filterSelectValue) ? filterSelectValue.join(',') : '',
    searchFilterSelectValue,
    searchValue ?? ''
  ])

  // — Effect: 대기 채팅방 소켓 이벤트 시 전체 탭만 리페치 —
  useEffect(() => {
    if (brandIds.length === 0 || allTabRefreshTrigger <= 0) return
    const brandIdsStr = brandIds.join(',')
    const abortController = new AbortController()
    const statuses = getAllTabStatusesFromFilter(filterSelectValue)
    const searchType = SEARCH_TYPE_MAP[searchFilterSelectValue] ?? 'NAME'
    setLoadingByStatus(prev => ({ ...prev, all: true }))
    api
      .chatRoomList()
      .getChatRoomListByStatus({
        sendData: {
          brandIds: brandIdsStr,
          statuses,
          searchType,
          keyword: searchValue ?? '',
          startDate: formatDateToYYYYMMDD(startDateRange),
          endDate: formatDateToYYYYMMDD(endDateRange),
          page: 1,
          size: ALL_TAB_PAGE_SIZE,
          isAll: true,
          isPage: true
        }
      })
      .then(res => {
        if (abortController.signal.aborted) return
        const list = getListFromRes(res)
        const total = getTotalFromRes(res, list.length)
        setChatListByStatus(prev => ({ ...prev, all: list }))
        setTotalElementsByStatus(prev => ({ ...prev, all: total }))
        setPageByStatus(prev => ({ ...prev, all: 1 }))
        setHasMoreByStatus(prev => ({ ...prev, all: list.length < total }))
      })
      .catch(err => {
        if (!abortController.signal.aborted) setErrorByStatus(prev => ({ ...prev, all: err }))
      })
      .finally(() => {
        if (!abortController.signal.aborted) setLoadingByStatus(prev => ({ ...prev, all: false }))
      })
    return () => abortController.abort()
  }, [
    allTabRefreshTrigger,
    brandIds.join(','),
    filterSelectValue,
    searchFilterSelectValue,
    searchValue,
    startDateRange,
    endDateRange
  ])

  // — Effect: Navbar/상담 시작 → WAITING → ACTIVE 낙관적 업데이트 (API 목록 또는 소켓 대기열) —
  useEffect(() => {
    if (!optimisticChatStartRoomId) return
    const chatRoomId = optimisticChatStartRoomId
    let moveResult = null
    setChatListByStatus(prev => {
      const result = moveChatBetweenStatuses(prev, {
        fromStatus: 'WAITING',
        toStatus: 'ACTIVE',
        chatRoomId,
        transform: chat => ({
          ...chat,
          status: 'ACTIVE',
          agent: createPlaceholderAgent(),
          startTime: new Date().toISOString()
        })
      })
      if (result) moveResult = result
      if (result) return result.chatListByStatus
      // 소켓으로만 들어온 방(API WAITING에 없음): ACTIVE에 직접 추가
      const fromSocket = (waitingChats ?? []).find(w => String(getRoomId(w)) === String(chatRoomId))
      if (fromSocket) {
        const activeList = prev.ACTIVE ?? []
        const transformed = {
          ...fromSocket,
          status: 'ACTIVE',
          agent: createPlaceholderAgent(),
          startTime: new Date().toISOString()
        }
        return {
          ...prev,
          ACTIVE: [...activeList, transformed],
          all: buildAllFromStatus({ ...prev, ACTIVE: [...activeList, transformed] })
        }
      }
      return prev
    })
    if (moveResult) {
      setTotalElementsByStatus(prev => adjustTotalsForMove(prev, moveResult.fromStatus, moveResult.toStatus))
    } else {
      const fromSocket = (waitingChats ?? []).some(w => String(getRoomId(w)) === String(chatRoomId))
      if (fromSocket) {
        setTotalElementsByStatus(prev => ({
          ...prev,
          WAITING: Math.max(0, (prev.WAITING ?? 0) - 1),
          ACTIVE: (prev.ACTIVE ?? 0) + 1
        }))
      }
    }
  }, [optimisticChatStartRoomId, waitingChats])

  // — Effect: 상담 종료 → ACTIVE → SUMMARY_WAITING 낙관적 업데이트 —
  useEffect(() => {
    if (!closedChatRoomId) return
    let moveResult = null
    setChatListByStatus(prev => {
      const result = moveChatBetweenStatuses(prev, {
        fromStatus: 'ACTIVE',
        toStatus: 'SUMMARY_WAITING',
        chatRoomId: closedChatRoomId,
        transform: chat => ({ ...chat, status: 'SUMMARY_WAITING' })
      })
      if (result) moveResult = result
      return result ? result.chatListByStatus : prev
    })
    if (moveResult) {
      setTotalElementsByStatus(prev => adjustTotalsForMove(prev, moveResult.fromStatus, moveResult.toStatus))
    }
    onClosedChatRoomHandled?.()
  }, [closedChatRoomId, onClosedChatRoomHandled])

  // — Effect: 상담 이관 성공 → ACTIVE/HOLD → SUMMARY_WAITING + Summary API 재호출 —
  useEffect(() => {
    if (!takeOverChatRoomId || brandIds.length === 0) return
    const chatRoomId = takeOverChatRoomId
    let moveResult = null
    setChatListByStatus(prev => {
      // ACTIVE에서 찾기
      const activeResult = moveChatBetweenStatuses(prev, {
        fromStatus: 'ACTIVE',
        toStatus: 'SUMMARY_WAITING',
        chatRoomId,
        transform: chat => ({ ...chat, status: 'SUMMARY_WAITING' })
      })
      if (activeResult) {
        moveResult = activeResult
        return activeResult.chatListByStatus
      }
      // HOLD에서 찾기 (보류중인 상담건 이관 시)
      const holdResult = moveChatBetweenStatuses(prev, {
        fromStatus: 'HOLD',
        toStatus: 'SUMMARY_WAITING',
        chatRoomId,
        transform: chat => ({ ...chat, status: 'SUMMARY_WAITING' })
      })
      if (holdResult) {
        moveResult = holdResult
        return holdResult.chatListByStatus
      }
      return prev
    })
    if (moveResult) {
      setTotalElementsByStatus(prev => adjustTotalsForMove(prev, moveResult.fromStatus, moveResult.toStatus))
    }
    const brandIdsStr = brandIds.join(',')
    api
      .chatRoomList()
      .getSummaryChatRoomListByStatus({
        sendData: { brandIds: brandIdsStr, page: 1, size: PAGE_SIZE, status: 'WAIT' }
      })
      .then(res => {
        const list = getListFromRes(res, true)
        // Summary API 응답 데이터의 status를 SUMMARY_WAITING으로 강제 설정
        const normalizedList = list.map(item => ({ ...item, status: 'SUMMARY_WAITING' }))
        setChatListByStatus(prev => ({ ...prev, SUMMARY_WAITING: normalizedList }))
        setTotalElementsByStatus(prev => ({ ...prev, SUMMARY_WAITING: getTotalFromRes(res, normalizedList.length) }))
      })
      .catch(() => {})
      .finally(() => onTakeOverHandled?.())
  }, [takeOverChatRoomId, brandIds.join(','), onTakeOverHandled])

  // — Effect: 보류/재개 토글 → 소켓 이벤트로만 처리 (낙관적 업데이트 제거) —
  // 보류/재개 상태 변경은 소켓 이벤트(CHAT_ROOM_STATUS_UPDATE)로만 처리됩니다.
  // holdToggleEvent는 상세 재조회용으로만 사용됩니다.

  // — Effect: 새 메시지 상태 초기화 (chatListByStatus.all 변경 시) —
  useEffect(() => {
    const initialStatus = {}
    const allList = chatListByStatus.all ?? []
    allList.forEach(chat => {
      if (chat.newMessage && chat.chatRoomId) initialStatus[chat.chatRoomId] = true
    })
    setNewMessageStatus(prev => ({ ...prev, ...initialStatus }))
  }, [chatListByStatus.all?.length])

  // — Effect: 탭 변경 시 검색어·검색 필터 초기화 —
  useEffect(() => {
    if (searchInputRef.current) searchInputRef.current.value = ''
    setSearchValue('')
    setSearchFilterSelectValue('name')
  }, [statusTabValue])

  // — Derived: 탭 카운트·필터링·탭 리스트 (WAITING은 소켓 병합 목록 사용) —
  const statusCounts = useMemo(
    () =>
      Object.fromEntries(
        Object.keys(INITIAL_HAS_MORE_BY_STATUS).map(key => [
          key,
          key === 'WAITING'
            ? (chatListByStatusMerged.WAITING ?? []).length
            : (totalElementsByStatus[key] ?? (chatListByStatus[key] ?? []).length)
        ])
      ),
    [totalElementsByStatus, chatListByStatus, chatListByStatusMerged]
  )

  const newMessageCounts = useMemo(() => {
    const counts = {}
    STATUS_TAB_ITEMS.forEach(({ value }) => {
      if (value !== 'all') counts[value] = 0
    })
    STATUS_TAB_ITEMS.forEach(({ value }) => {
      if (value === 'all') return
      const list = chatListByStatusMerged[value] ?? []
      list.forEach(chat => {
        if (newMessageStatus[chat.chatRoomId] === true) counts[value]++
      })
    })
    return counts
  }, [chatListByStatusMerged, newMessageStatus])

  const statusTabListBase = useMemo(
    () => STATUS_TAB_ITEMS.map(({ value, label }) => ({ value, label, count: statusCounts[value] })),
    [statusCounts]
  )

  const applyAllTabFilters = useCallback(
    (data, options = {}) => {
      const { includeSearch = false } = options
      let result = data
      if (startDateRange && endDateRange) {
        result = filterByDateRange(result, startDateRange, endDateRange)
      }
      result = filterByStatusFilter(result, filterSelectValue, FILTER_MENU_OPTIONS, FILTER_ID_TO_STATUS)
      if (includeSearch && searchValue?.trim()) {
        result = performSearch(result, searchFilterSelectValue, searchValue)
      }
      return result
    },
    [startDateRange, endDateRange, filterSelectValue, searchValue, searchFilterSelectValue]
  )

  const filteredChatList = useMemo(() => {
    const list = chatListByStatusMerged[statusTabValue] ?? []
    if (statusTabValue === 'all') return applyAllTabFilters(list, { includeSearch: true })
    if (searchValue?.trim()) return performSearch(list, searchFilterSelectValue, searchValue)
    return list
  }, [chatListByStatusMerged, statusTabValue, applyAllTabFilters, searchValue, searchFilterSelectValue])

  const statusTabList = useMemo(
    () =>
      statusTabListBase.map(tab =>
        tab.value === 'all' ? { ...tab } : { ...tab, badge: (newMessageCounts[tab.value] || 0) > 0 }
      ),
    [statusTabListBase, newMessageCounts]
  )

  // — Handlers —
  const handleSelectChange = useCallback((type, data) => {
    switch (type) {
      case 'brand':
        if (data?.select) setBrandSelectValue(Array.isArray(data.select) ? data.select : [])
        break
      case 'searchFilter':
        if (data?.select) {
          setSearchFilterSelectValue(data.select)
          if (searchInputRef.current) searchInputRef.current.value = ''
          setSearchValue('')
        }
        break
      case 'filter':
        if (data?.filter) setFilterSelectValue(Array.isArray(data.filter) ? data.filter : [])
        break
    }
  }, [])

  const handleRefreshButtonClick = useCallback(() => {
    if (searchInputRef.current) searchInputRef.current.value = ''
    setSearchValue('')
    setSearchFilterSelectValue('name')
  }, [])

  const handleSearchKeyDown = useCallback(event => {
    if (event.key === 'Enter') {
      setSearchValue(event.target.value?.trim() || '')
    }
  }, [])

  const handleOnChangeRange = useCallback(dates => {
    const [start, end] = dates
    setStartDateRange(start)
    setEndDateRange(end)
  }, [])

  const handleFilterMenuToggle = useCallback((event, action = 'close') => {
    if (action === 'open' && event) setFilterMenuAnchorEl(event.currentTarget)
    else setFilterMenuAnchorEl(null)
  }, [])

  const handleChatCardClick = useCallback(chatRoomId => {
    if (chatRoomId) setNewMessageStatus(prev => ({ ...prev, [chatRoomId]: false }))
  }, [])

  const handleLoadMore = useCallback(
    async tabValue => {
      if (brandIds.length === 0 || loadingMoreByStatus[tabValue] || !hasMoreByStatus[tabValue]) return
      setLoadingMoreByStatus(prev => ({ ...prev, [tabValue]: true }))
      const nextPage = (pageByStatus[tabValue] ?? 1) + 1
      const brandIdsStr = brandIds.join(',')
      try {
        if (tabValue === 'all') {
          const searchType = SEARCH_TYPE_MAP[searchFilterSelectValue] ?? 'NAME'
          const res = await api.chatRoomList().getChatRoomListByStatus({
            sendData: {
              brandIds: brandIdsStr,
              statuses: ALL_TAB_STATUSES,
              searchType,
              keyword: searchValue ?? '',
              startDate: formatDateToYYYYMMDD(startDateRange) || formatDateToYYYYMMDD(getDefaultDateRange().start),
              endDate: formatDateToYYYYMMDD(endDateRange) || formatDateToYYYYMMDD(getDefaultDateRange().end),
              page: nextPage,
              size: ALL_TAB_PAGE_SIZE,
              isAll: true,
              isPage: true
            }
          })
          const newList = getListFromRes(res)
          setChatListByStatus(prev => ({ ...prev, all: [...(prev.all ?? []), ...newList] }))
          setHasMoreByStatus(prev => ({ ...prev, all: newList.length >= ALL_TAB_PAGE_SIZE }))
        } else if (MAIN_API_STATUS.includes(tabValue)) {
          const res = await api.chatRoomList().getChatRoomListByStatus({
            sendData: {
              brandIds: brandIdsStr,
              statuses: tabValue,
              isAll: false,
              isPage: true,
              page: nextPage,
              size: PAGE_SIZE
            }
          })
          const newList = getListFromRes(res)
          // Main API 응답 데이터의 status를 요청한 상태값으로 강제 설정
          const normalizedList = newList.map(item => ({ ...item, status: tabValue }))
          setChatListByStatus(prev => ({ ...prev, [tabValue]: [...(prev[tabValue] ?? []), ...normalizedList] }))
          setHasMoreByStatus(prev => ({ ...prev, [tabValue]: normalizedList.length >= PAGE_SIZE }))
        } else if (SUMMARY_API_STATUS_MAP[tabValue]) {
          const apiStatus = SUMMARY_API_STATUS_MAP[tabValue]
          const res = await api.chatRoomList().getSummaryChatRoomListByStatus({
            sendData: { brandIds: brandIdsStr, page: nextPage, size: PAGE_SIZE, status: apiStatus }
          })
          const newList = getListFromRes(res, true)
          // Summary API 응답 데이터의 status를 UI 상태값으로 강제 설정
          const normalizedList = newList.map(item => ({ ...item, status: tabValue }))
          setChatListByStatus(prev => ({ ...prev, [tabValue]: [...(prev[tabValue] ?? []), ...normalizedList] }))
          setHasMoreByStatus(prev => ({ ...prev, [tabValue]: normalizedList.length >= PAGE_SIZE }))
        }
        setPageByStatus(prev => ({ ...prev, [tabValue]: nextPage }))
      } catch (err) {
        setErrorByStatus(prev => ({ ...prev, [tabValue]: err }))
      } finally {
        setLoadingMoreByStatus(prev => ({ ...prev, [tabValue]: false }))
      }
    },
    [
      brandIds,
      pageByStatus,
      hasMoreByStatus,
      loadingMoreByStatus,
      searchFilterSelectValue,
      searchValue,
      startDateRange,
      endDateRange
    ]
  )

  // — Return (WAITING 실시간 반영을 위해 병합 목록 노출) —
  return {
    mapChatToListItem,
    performSearch,
    formatDateToYYYYMMDD,
    brandSelectValue,
    chatListByStatus: chatListByStatusMerged,
    newMessageStatus,
    statusTabValue,
    searchFilterSelectValue,
    searchValue,
    startDateRange,
    endDateRange,
    isDatePickerOpen,
    datePickerRef,
    filterMenuAnchorEl,
    isFilterMenuOpen,
    filterSelectValue,
    loadingByStatus,
    errorByStatus,
    hasMoreByStatus,
    loadingMoreByStatus,
    filteredChatList,
    statusTabList,
    searchInputRef,
    setStatusTabValue,
    setIsDatePickerOpen,
    handleSelectChange,
    handleRefreshButtonClick,
    handleSearchKeyDown,
    handleOnChangeRange,
    handleFilterMenuToggle,
    handleChatCardClick,
    handleLoadMore
  }
}
