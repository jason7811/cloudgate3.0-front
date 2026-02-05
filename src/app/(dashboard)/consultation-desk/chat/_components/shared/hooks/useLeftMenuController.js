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
  SEARCH_FILTER_OPTIONS,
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
  STATUS_TAB_ITEMS
} from '@/app/(dashboard)/consultation-desk/chat/_components/shared'

/** API 응답에서 목록 배열 추출 (메인/전체: data, Summary: data 또는 content) */
const getListFromRes = (res, useContent = false) => {
  const data = res?.data
  const list = data?.data ?? (useContent ? data?.content : undefined) ?? data ?? []
  return Array.isArray(list) ? list : []
}

/** API 응답에서 totalElements 추출 */
const getTotalFromRes = (res, fallback = 0) => {
  const t = res?.data?.totalElements ?? fallback
  return typeof t === 'number' ? t : 0
}

/**
 * LeftMenu의 "동시 상태 처리" 로직(목록 fetch/abort, 페이지네이션, 낙관적 업데이트, 카운트/필터링)을 shared로 이동
 * UI는 이 훅에서 내려주는 값/핸들러로 렌더만 수행.
 */
export function useLeftMenuController({
  optimisticChatStartRoomId,
  closedChatRoomId,
  holdToggleEvent,
  onClosedChatRoomHandled,
  onHoldToggleHandled,
  takeOverChatRoomId,
  onTakeOverHandled
}) {
  // — State: 목록·로딩·페이지네이션 —
  const [brandSelectValue, setBrandSelectValue] = useState([])
  const [chatListByStatus, setChatListByStatus] = useState(INITIAL_CHAT_LIST_BY_STATUS)
  const [totalElementsByStatus, setTotalElementsByStatus] = useState(INITIAL_TOTAL_ELEMENTS_BY_STATUS)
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

  // 브랜드 선택이 비어 있으면 목록/API 호출 안 함 → 화면에 아무것도 안 뿌림 (아래 effect에서 brandIds.length === 0 시 초기화 처리)

  // — Effects: 브랜드 변경 시 채팅 목록 재조회 —
  useEffect(() => {
    if (brandIds.length === 0) {
      setChatListByStatus(INITIAL_CHAT_LIST_BY_STATUS)
      setTotalElementsByStatus(INITIAL_TOTAL_ELEMENTS_BY_STATUS)
      setLoadingByStatus({})
      setErrorByStatus({})
      return
    }

    const brandIdsStr = brandIds.join(',')
    const mainParams = {
      brandIds: brandIdsStr,
      isAll: false,
      isPage: true,
      page: 1,
      size: PAGE_SIZE
    }
    const summaryParams = { brandIds: brandIdsStr, page: 1, size: PAGE_SIZE }

    const abortController = new AbortController()

    const runFetches = async () => {
      const newLoading = { all: true }
      MAIN_API_STATUS.forEach(s => {
        newLoading[s] = true
      })
      newLoading.SUMMARY_WAITING = true
      newLoading.COMPLETED = true
      setLoadingByStatus(prev => ({ ...prev, ...newLoading }))
      setErrorByStatus({})

      const results = { ...INITIAL_CHAT_LIST_BY_STATUS }
      const totalElements = { ...INITIAL_TOTAL_ELEMENTS_BY_STATUS }

      // 메인 API: 상태별 호출 → data + totalElements 저장
      await Promise.all(
        MAIN_API_STATUS.map(async status => {
          try {
            const res = await api.chatRoomList().getChatRoomListByStatus({
              sendData: { ...mainParams, statuses: status }
            })
            results[status] = getListFromRes(res)
            totalElements[status] = getTotalFromRes(res, results[status].length)
          } catch (err) {
            if (err.name !== 'AbortError') {
              setErrorByStatus(prev => ({ ...prev, [status]: err }))
            }
            results[status] = []
            totalElements[status] = 0
          } finally {
            setLoadingByStatus(prev => ({ ...prev, [status]: false }))
          }
        })
      )

      // Summary API: status=WAIT(후처리), status=COMPLETED(완료) 각각 호출
      for (const [resultKey, apiStatus] of Object.entries(SUMMARY_API_STATUS_MAP)) {
        try {
          const res = await api.chatRoomList().getSummaryChatRoomListByStatus({
            sendData: { ...summaryParams, status: apiStatus }
          })
          results[resultKey] = getListFromRes(res, true)
          totalElements[resultKey] = getTotalFromRes(res, results[resultKey].length)
        } catch (err) {
          if (err.name !== 'AbortError') {
            setErrorByStatus(prev => ({ ...prev, [resultKey]: err }))
          }
          results[resultKey] = []
          totalElements[resultKey] = 0
        } finally {
          setLoadingByStatus(prev => ({ ...prev, [resultKey]: false }))
        }
      }

      // 전체 탭: isAll=true, isPage=true 한 번 호출
      try {
        const searchType = SEARCH_TYPE_MAP[searchFilterSelectValue] ?? 'NAME'
        const allRes = await api.chatRoomList().getChatRoomListByStatus({
          sendData: {
            brandIds: brandIdsStr,
            statuses: ALL_TAB_STATUSES,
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
        results.all = getListFromRes(allRes)
        totalElements.all = getTotalFromRes(allRes, results.all.length)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setErrorByStatus(prev => ({ ...prev, all: err }))
        }
        results.all = []
        totalElements.all = 0
      }

      if (!abortController.signal.aborted) {
        setChatListByStatus(results)
        setTotalElementsByStatus(totalElements)
        setPageByStatus({ ...INITIAL_PAGE_BY_STATUS })
        setHasMoreByStatus(
          Object.fromEntries(
            Object.keys(INITIAL_HAS_MORE_BY_STATUS).map(key => [
              key,
              (results[key] ?? []).length < (totalElements[key] ?? 0)
            ])
          )
        )
      }
    }

    runFetches().finally(() => {
      if (!abortController.signal.aborted) {
        setLoadingByStatus(prev => ({ ...prev, all: false }))
      }
    })
    return () => abortController.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandIds.join(',')])

  // Navbar에서 상담 시작 시 낙관적 업데이트: WAITING → ACTIVE
  useEffect(() => {
    if (!optimisticChatStartRoomId) return
    const chatRoomId = optimisticChatStartRoomId
    setChatListByStatus(prev => {
      const waitingList = prev.WAITING ?? []
      const chatToMove = waitingList.find(chat => chat.chatRoomId === chatRoomId)
      if (!chatToMove) return prev
      const updatedChat = {
        ...chatToMove,
        status: 'ACTIVE',
        agent: {
          callWorkingStatus: 'WORKING',
          createBy: 'user1',
          createDate: Date.now(),
          email: 'agent@thewc.co.kr',
          id: 1,
          loginId: 'agent123',
          modifyBy: 'user1',
          modifyDate: Date.now(),
          name: '상담사',
          ticketAgentId: 1000,
          workingStatus: 'WORKING'
        },
        startTime: new Date().toISOString()
      }
      const newWaiting = waitingList.filter(chat => chat.chatRoomId !== chatRoomId)
      const newActive = [...(prev.ACTIVE ?? []), updatedChat]
      const newAll = [
        ...(prev.ASSIGN ?? []),
        ...newActive,
        ...(prev.HOLD ?? []),
        ...(prev.SUMMARY_WAITING ?? []),
        ...(prev.COMPLETED ?? []),
        ...(prev.TAKE_OVER_ROOM ?? []),
        ...newWaiting
      ]
      return {
        ...prev,
        WAITING: newWaiting,
        ACTIVE: newActive,
        all: newAll
      }
    })
  }, [optimisticChatStartRoomId])

  // 상담 종료 시 낙관적 업데이트: ACTIVE → SUMMARY_WAITING (StatusTabBox 카운트 반영)
  useEffect(() => {
    if (!closedChatRoomId) return
    const chatRoomId = closedChatRoomId
    setChatListByStatus(prev => {
      const activeList = prev.ACTIVE ?? []
      const chatToMove = activeList.find(
        chat => chat.chatRoomId != null && String(chat.chatRoomId) === String(chatRoomId)
      )
      if (!chatToMove) return prev
      const updatedChat = { ...chatToMove, status: 'SUMMARY_WAITING' }
      const newActive = activeList.filter(
        chat => chat.chatRoomId == null || String(chat.chatRoomId) !== String(chatRoomId)
      )
      const newSummaryWaiting = [...(prev.SUMMARY_WAITING ?? []), updatedChat]
      const newAll = [
        ...(prev.ASSIGN ?? []),
        ...newActive,
        ...(prev.HOLD ?? []),
        ...newSummaryWaiting,
        ...(prev.COMPLETED ?? []),
        ...(prev.TAKE_OVER_ROOM ?? []),
        ...(prev.WAITING ?? [])
      ]
      return {
        ...prev,
        ACTIVE: newActive,
        SUMMARY_WAITING: newSummaryWaiting,
        all: newAll
      }
    })
    setTotalElementsByStatus(prev => ({
      ...prev,
      ACTIVE: Math.max(0, (prev.ACTIVE ?? 0) - 1),
      SUMMARY_WAITING: (prev.SUMMARY_WAITING ?? 0) + 1
    }))
    onClosedChatRoomHandled?.()
  }, [closedChatRoomId, onClosedChatRoomHandled])

  // 상담 이관 성공 시: 해당 상담건을 후처리(SUMMARY_WAITING)로 이동 후 summary WAIT API 재호출
  useEffect(() => {
    if (!takeOverChatRoomId || brandIds.length === 0) return
    const chatRoomId = takeOverChatRoomId
    setChatListByStatus(prev => {
      const activeList = prev.ACTIVE ?? []
      const chatToMove = activeList.find(
        chat => chat.chatRoomId != null && String(chat.chatRoomId) === String(chatRoomId)
      )
      if (!chatToMove) return prev
      const updatedChat = { ...chatToMove, status: 'SUMMARY_WAITING' }
      const newActive = activeList.filter(
        chat => chat.chatRoomId == null || String(chat.chatRoomId) !== String(chatRoomId)
      )
      const newSummaryWaiting = [...(prev.SUMMARY_WAITING ?? []), updatedChat]
      return {
        ...prev,
        ACTIVE: newActive,
        SUMMARY_WAITING: newSummaryWaiting,
        all: [
          ...(prev.ASSIGN ?? []),
          ...newActive,
          ...(prev.HOLD ?? []),
          ...newSummaryWaiting,
          ...(prev.COMPLETED ?? []),
          ...(prev.TAKE_OVER_ROOM ?? []),
          ...(prev.WAITING ?? [])
        ]
      }
    })
    setTotalElementsByStatus(prev => ({
      ...prev,
      ACTIVE: Math.max(0, (prev.ACTIVE ?? 0) - 1),
      SUMMARY_WAITING: (prev.SUMMARY_WAITING ?? 0) + 1
    }))
    const brandIdsStr = brandIds.join(',')
    api
      .chatRoomList()
      .getSummaryChatRoomListByStatus({
        sendData: { brandIds: brandIdsStr, page: 1, size: PAGE_SIZE, status: 'WAIT' }
      })
      .then(res => {
        const list = getListFromRes(res, true)
        setChatListByStatus(prev => ({ ...prev, SUMMARY_WAITING: list }))
        setTotalElementsByStatus(prev => ({ ...prev, SUMMARY_WAITING: getTotalFromRes(res, list.length) }))
      })
      .catch(() => {})
      .finally(() => {
        onTakeOverHandled?.()
      })
  }, [takeOverChatRoomId, brandIds.join(','), onTakeOverHandled])

  // 상담 보류/재개 토글 시 낙관적 업데이트: ACTIVE ↔ HOLD (StatusTabBox 카운트 반영)
  useEffect(() => {
    const chatRoomId = holdToggleEvent?.id
    if (!chatRoomId) return
    let moveDirection = null // 'A2H' | 'H2A' | null

    setChatListByStatus(prev => {
      const activeList = prev.ACTIVE ?? []
      const holdList = prev.HOLD ?? []

      const inActive = activeList.find(
        chat => chat.chatRoomId != null && String(chat.chatRoomId) === String(chatRoomId)
      )
      const inHold = holdList.find(chat => chat.chatRoomId != null && String(chat.chatRoomId) === String(chatRoomId))

      // ACTIVE -> HOLD
      if (inActive) {
        moveDirection = 'A2H'
        const updatedChat = { ...inActive, status: 'HOLD' }
        const newActive = activeList.filter(
          chat => chat.chatRoomId == null || String(chat.chatRoomId) !== String(chatRoomId)
        )
        const newHold = [...holdList.filter(chat => String(chat.chatRoomId) !== String(chatRoomId)), updatedChat]
        const newAll = [
          ...(prev.ASSIGN ?? []),
          ...newActive,
          ...newHold,
          ...(prev.SUMMARY_WAITING ?? []),
          ...(prev.COMPLETED ?? []),
          ...(prev.TAKE_OVER_ROOM ?? []),
          ...(prev.WAITING ?? [])
        ]
        return { ...prev, ACTIVE: newActive, HOLD: newHold, all: newAll }
      }

      // HOLD -> ACTIVE
      if (inHold) {
        moveDirection = 'H2A'
        const updatedChat = { ...inHold, status: 'ACTIVE' }
        const newHold = holdList.filter(
          chat => chat.chatRoomId == null || String(chat.chatRoomId) !== String(chatRoomId)
        )
        const newActive = [...activeList.filter(chat => String(chat.chatRoomId) !== String(chatRoomId)), updatedChat]
        const newAll = [
          ...(prev.ASSIGN ?? []),
          ...newActive,
          ...newHold,
          ...(prev.SUMMARY_WAITING ?? []),
          ...(prev.COMPLETED ?? []),
          ...(prev.TAKE_OVER_ROOM ?? []),
          ...(prev.WAITING ?? [])
        ]
        return { ...prev, ACTIVE: newActive, HOLD: newHold, all: newAll }
      }

      return prev
    })

    if (moveDirection === 'A2H') {
      setTotalElementsByStatus(prev => ({
        ...prev,
        ACTIVE: Math.max(0, (prev.ACTIVE ?? 0) - 1),
        HOLD: (prev.HOLD ?? 0) + 1
      }))
    } else if (moveDirection === 'H2A') {
      setTotalElementsByStatus(prev => ({
        ...prev,
        HOLD: Math.max(0, (prev.HOLD ?? 0) - 1),
        ACTIVE: (prev.ACTIVE ?? 0) + 1
      }))
    }

    onHoldToggleHandled?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [holdToggleEvent?.seq])

  // 새 메시지 상태 초기화: chatListByStatus 변경 시
  useEffect(() => {
    const initialStatus = {}
    const allList = chatListByStatus.all ?? []
    allList.forEach(chat => {
      if (chat.newMessage && chat.chatRoomId) {
        initialStatus[chat.chatRoomId] = true
      }
    })
    setNewMessageStatus(prev => ({ ...prev, ...initialStatus }))
  }, [chatListByStatus.all?.length])

  // 탭 변경 시 검색어 및 검색 필터 초기화
  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.value = ''
    }
    setSearchValue('')
    setSearchFilterSelectValue('name')
  }, [statusTabValue])

  // — Derived: 탭 카운트·필터링·탭 리스트 —
  const statusCounts = useMemo(
    () =>
      Object.fromEntries(
        Object.keys(INITIAL_HAS_MORE_BY_STATUS).map(key => [
          key,
          totalElementsByStatus[key] ?? (chatListByStatus[key] ?? []).length
        ])
      ),
    [totalElementsByStatus, chatListByStatus]
  )

  const newMessageCounts = useMemo(() => {
    const counts = {}
    STATUS_TAB_ITEMS.forEach(({ value }) => {
      if (value === 'all') return
      counts[value] = 0
    })
    STATUS_TAB_ITEMS.forEach(({ value }) => {
      if (value === 'all') return
      const list = chatListByStatus[value] ?? []
      list.forEach(chat => {
        if (newMessageStatus[chat.chatRoomId] === true) counts[value]++
      })
    })
    return counts
  }, [chatListByStatus, newMessageStatus])

  const statusTabListBase = useMemo(
    () => STATUS_TAB_ITEMS.map(({ value, label }) => ({ value, label, count: statusCounts[value] })),
    [statusCounts]
  )

  /** 전체 탭 전용: 날짜·필터·검색 적용 (다른 탭으로 이동해도 전체 탭 숫자 유지) */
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

  // 현재 탭에 표시할 리스트
  const filteredChatList = useMemo(() => {
    const list = chatListByStatus[statusTabValue] ?? []
    if (statusTabValue === 'all') {
      return applyAllTabFilters(list, { includeSearch: true })
    }
    if (searchValue?.trim()) {
      return performSearch(list, searchFilterSelectValue, searchValue)
    }
    return list
  }, [chatListByStatus, statusTabValue, applyAllTabFilters, searchValue, searchFilterSelectValue])

  const statusTabList = useMemo(
    () =>
      statusTabListBase.map(tab => {
        if (tab.value === 'all') return { ...tab }
        return { ...tab, badge: (newMessageCounts[tab.value] || 0) > 0 }
      }),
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
      const inputValue = event.target.value?.trim() || ''
      setSearchValue(inputValue)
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
    if (!chatRoomId) return
    setNewMessageStatus(prev => ({ ...prev, [chatRoomId]: false }))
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
          setChatListByStatus(prev => ({ ...prev, [tabValue]: [...(prev[tabValue] ?? []), ...newList] }))
          setHasMoreByStatus(prev => ({ ...prev, [tabValue]: newList.length >= PAGE_SIZE }))
        } else if (SUMMARY_API_STATUS_MAP[tabValue]) {
          const apiStatus = SUMMARY_API_STATUS_MAP[tabValue]
          const res = await api.chatRoomList().getSummaryChatRoomListByStatus({
            sendData: { brandIds: brandIdsStr, page: nextPage, size: PAGE_SIZE, status: apiStatus }
          })
          const newList = getListFromRes(res, true)
          setChatListByStatus(prev => ({ ...prev, [tabValue]: [...(prev[tabValue] ?? []), ...newList] }))
          setHasMoreByStatus(prev => ({ ...prev, [tabValue]: newList.length >= PAGE_SIZE }))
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

  return {
    // data
    mapChatToListItem,
    performSearch,
    formatDateToYYYYMMDD,
    brandSelectValue,
    chatListByStatus,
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

    // setters/handlers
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
