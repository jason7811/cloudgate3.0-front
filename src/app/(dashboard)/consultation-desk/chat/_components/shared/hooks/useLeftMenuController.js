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
  STATUS_TAB_ITEMS
} from '@/app/(dashboard)/consultation-desk/chat/_components/shared'

// -----------------------------------------------------------------------------
// API 응답 유틸
// -----------------------------------------------------------------------------

const getListFromRes = (res, useContent = false) => {
  const data = res?.data
  const list = data?.data ?? (useContent ? data?.content : undefined) ?? data ?? []
  return Array.isArray(list) ? list : []
}

const getTotalFromRes = (res, fallback = 0) => {
  const t = res?.data?.totalElements ?? fallback
  return typeof t === 'number' ? t : 0
}

// -----------------------------------------------------------------------------
// 낙관적 업데이트 유틸 (상태 이동 + 카운트 조정)
// -----------------------------------------------------------------------------

/** all 배열 생성 순서 (단일 출처) */
const LIST_ORDER = ['ASSIGN', 'ACTIVE', 'HOLD', 'SUMMARY_WAITING', 'COMPLETED', 'TAKE_OVER_ROOM', 'WAITING']

const buildAllFromStatus = byStatus => LIST_ORDER.flatMap(k => byStatus[k] ?? [])

/** 상담 수락 시 넣는 placeholder agent */
const createPlaceholderAgent = () => ({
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
})

/**
 * 채팅 한 건을 fromStatus → toStatus로 옮긴 새 chatListByStatus 반환.
 * transform(chat)으로 이동할 채팅 객체 변환 가능.
 * @returns {{ chatListByStatus, fromStatus, toStatus } | null}
 */
function moveChatBetweenStatuses(prev, { fromStatus, toStatus, chatRoomId, transform = c => c }) {
  const fromList = prev[fromStatus] ?? []
  const chat = fromList.find(c => c.chatRoomId != null && String(c.chatRoomId) === String(chatRoomId))
  if (!chat) return null

  const newFrom = fromList.filter(c => c.chatRoomId == null || String(c.chatRoomId) !== String(chatRoomId))
  const toList = prev[toStatus] ?? []
  const newTo = [...toList, transform(chat)]
  const next = { ...prev, [fromStatus]: newFrom, [toStatus]: newTo }
  next.all = buildAllFromStatus(next)
  return { chatListByStatus: next, fromStatus, toStatus }
}

/** totalElementsByStatus에서 from -1, to +1 */
function adjustTotalsForMove(prev, fromStatus, toStatus) {
  return {
    ...prev,
    [fromStatus]: Math.max(0, (prev[fromStatus] ?? 0) - 1),
    [toStatus]: (prev[toStatus] ?? 0) + 1
  }
}

/** 전체 탭 API용 statuses: filterSelectValue(필터 id 배열) → API statuses 문자열 */
function getAllTabStatusesFromFilter(filterSelectValue) {
  if (!Array.isArray(filterSelectValue) || filterSelectValue.length === 0) return ALL_TAB_STATUSES
  const allIds = FILTER_MENU_OPTIONS.map(opt => String(opt.id))
  const selected = filterSelectValue.map(String)
  const isAllSelected = allIds.every(id => selected.includes(id))
  if (isAllSelected) return ALL_TAB_STATUSES
  const statuses = selected.map(id => FILTER_ID_TO_STATUS[id]).filter(Boolean)
  return statuses.length > 0 ? statuses.join(',') : ALL_TAB_STATUSES
}

// -----------------------------------------------------------------------------
// 훅
// -----------------------------------------------------------------------------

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
            results[status] = getListFromRes(res)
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
          results[resultKey] = getListFromRes(res, true)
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

  // — Effect: Navbar 상담 시작 → WAITING → ACTIVE 낙관적 업데이트 —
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
      return result ? result.chatListByStatus : prev
    })
    if (moveResult) {
      setTotalElementsByStatus(prev => adjustTotalsForMove(prev, moveResult.fromStatus, moveResult.toStatus))
    }
  }, [optimisticChatStartRoomId])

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

  // — Effect: 상담 이관 성공 → ACTIVE → SUMMARY_WAITING + Summary API 재호출 —
  useEffect(() => {
    if (!takeOverChatRoomId || brandIds.length === 0) return
    const chatRoomId = takeOverChatRoomId
    let moveResult = null
    setChatListByStatus(prev => {
      const result = moveChatBetweenStatuses(prev, {
        fromStatus: 'ACTIVE',
        toStatus: 'SUMMARY_WAITING',
        chatRoomId,
        transform: chat => ({ ...chat, status: 'SUMMARY_WAITING' })
      })
      if (result) moveResult = result
      return result ? result.chatListByStatus : prev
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
        setChatListByStatus(prev => ({ ...prev, SUMMARY_WAITING: list }))
        setTotalElementsByStatus(prev => ({ ...prev, SUMMARY_WAITING: getTotalFromRes(res, list.length) }))
      })
      .catch(() => {})
      .finally(() => onTakeOverHandled?.())
  }, [takeOverChatRoomId, brandIds.join(','), onTakeOverHandled])

  // — Effect: 보류/재개 토글 → ACTIVE ↔ HOLD 낙관적 업데이트 —
  useEffect(() => {
    const chatRoomId = holdToggleEvent?.id
    if (!chatRoomId) return

    let moveResult = null
    setChatListByStatus(prev => {
      // ACTIVE -> HOLD
      const a2h = moveChatBetweenStatuses(prev, {
        fromStatus: 'ACTIVE',
        toStatus: 'HOLD',
        chatRoomId,
        transform: chat => ({ ...chat, status: 'HOLD' })
      })
      if (a2h) {
        moveResult = a2h
        return a2h.chatListByStatus
      }
      // HOLD -> ACTIVE
      const h2a = moveChatBetweenStatuses(prev, {
        fromStatus: 'HOLD',
        toStatus: 'ACTIVE',
        chatRoomId,
        transform: chat => ({ ...chat, status: 'ACTIVE' })
      })
      if (h2a) moveResult = h2a
      return h2a ? h2a.chatListByStatus : prev
    })
    if (moveResult) {
      setTotalElementsByStatus(prev => adjustTotalsForMove(prev, moveResult.fromStatus, moveResult.toStatus))
    }
    onHoldToggleHandled?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [holdToggleEvent?.seq])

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
      if (value !== 'all') counts[value] = 0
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
    const list = chatListByStatus[statusTabValue] ?? []
    if (statusTabValue === 'all') return applyAllTabFilters(list, { includeSearch: true })
    if (searchValue?.trim()) return performSearch(list, searchFilterSelectValue, searchValue)
    return list
  }, [chatListByStatus, statusTabValue, applyAllTabFilters, searchValue, searchFilterSelectValue])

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

  // — Return —
  return {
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
