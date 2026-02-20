'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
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
  getAllTabStatusesFromFilter,
  getRoomId
} from '@/app/(dashboard)/consultation-desk/chat/_components/shared'
import {
  resetLeftMenuLists,
  setMainStatusResults,
  setAllTabResults,
  replaceChatListByStatus,
  adjustTotalsForMove as adjustTotalsForMoveAction,
  mergeTotalElementsSlice,
  setStatusListAndTotal,
  appendChatListForStatus,
  setHasMoreForStatus,
  setPageForStatus,
  mergeRoomPayload
} from '@/store/leftMenuSlice'
import { clearNewMessageRoom } from '@/store/chatSlice'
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
  takeOverPayload,
  onTakeOverHandled,
  allTabRefreshTrigger = 0,
  leftMenuApplyDeltaRef = null,
  waitingChats = []
}) {
  const dispatch = useDispatch()
  const agentId = useSelector(state => state.userInfo?.info?.agentId)
  // Redux: 탭별 목록·총개수·페이지·더보기
  const chatListByStatus = useSelector(state => state.leftMenu?.chatListByStatus ?? INITIAL_CHAT_LIST_BY_STATUS)
  const totalElementsByStatus = useSelector(
    state => state.leftMenu?.totalElementsByStatus ?? INITIAL_TOTAL_ELEMENTS_BY_STATUS
  )
  const pageByStatus = useSelector(state => state.leftMenu?.pageByStatus ?? INITIAL_PAGE_BY_STATUS)
  const hasMoreByStatus = useSelector(state => state.leftMenu?.hasMoreByStatus ?? INITIAL_HAS_MORE_BY_STATUS)
  const newMessageRoomIds = useSelector(state => state.chat?.newMessageRoomIds ?? {})

  // — State: 로컬 (목록 외) —
  const [brandSelectValue, setBrandSelectValue] = useState([])

  // 델타 업데이트 함수 제공 (Redux 디스패치)
  const deltaRef = useLeftMenuDelta()
  useEffect(() => {
    if (leftMenuApplyDeltaRef) {
      leftMenuApplyDeltaRef.current = deltaRef.current
    }
  }, [leftMenuApplyDeltaRef, deltaRef])
  const [loadingByStatus, setLoadingByStatus] = useState({})
  const [errorByStatus, setErrorByStatus] = useState({})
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

  // 낙관적 업데이트 effect가 chatListByStatus 변경 시 재실행되며 무한 루프되는 것 방지 (트리거당 1회만 처리)
  const lastHandledOptimisticRoomRef = useRef(null)
  const lastHandledClosedRoomRef = useRef(null)
  const lastHandledTakeOverRoomRef = useRef(null)

  const brandIds = useMemo(
    () => (Array.isArray(brandSelectValue) ? brandSelectValue.map(String) : []),
    [brandSelectValue]
  )

  // WAITING: API + 소켓 대기열 병합. 이관 탭: TRANSFER(보낸 건) + TAKE_OVER_ROOM(받은 건) 병합
  // 후처리 탭: SUMMARY_WAITING에서 '내가 이관 받은 건'(TAKE_OVER_ROOM에 있고 agent.id===나) 제외 → 이관 탭에만 표시
  const chatListByStatusMerged = useMemo(() => {
    const apiWaiting = chatListByStatus.WAITING ?? []
    const apiIds = new Set(apiWaiting.map(c => String(getRoomId(c))))
    const fromSocket = (Array.isArray(waitingChats) ? waitingChats : []).filter(w => !apiIds.has(String(getRoomId(w))))
    const transferList = chatListByStatus.TRANSFER ?? []
    const takeOverList = chatListByStatus.TAKE_OVER_ROOM ?? []
    const takeOverRoomIdsByMe = new Set(
      (takeOverList || [])
        .filter(r => agentId != null && String(r?.agent?.id) === String(agentId))
        .map(r => String(getRoomId(r)))
    )
    const summaryWaiting = (chatListByStatus.SUMMARY_WAITING ?? []).filter(
      room => !takeOverRoomIdsByMe.has(String(getRoomId(room)))
    )
    return {
      ...chatListByStatus,
      WAITING: [...apiWaiting, ...fromSocket],
      SUMMARY_WAITING: summaryWaiting,
      TAKE_OVER_ROOM: [...transferList, ...takeOverList]
    }
  }, [chatListByStatus, waitingChats, agentId])

  // — Effect: 브랜드 변경 시 채팅 목록 전체 재조회 —
  useEffect(() => {
    if (brandIds.length === 0) {
      dispatch(resetLeftMenuLists())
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
        dispatch(setMainStatusResults({ results, totalElements }))
      }
    }

    runFetches()
    return () => abortController.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandIds.join(','), dispatch])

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
        dispatch(setAllTabResults({ list, total }))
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
    searchValue ?? '',
    dispatch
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
        dispatch(setAllTabResults({ list, total }))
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
    endDateRange,
    dispatch
  ])

  // — Effect: Navbar/상담 시작 → WAITING → ACTIVE 낙관적 업데이트 (API 목록 또는 소켓 대기열) —
  useEffect(() => {
    if (!optimisticChatStartRoomId) {
      lastHandledOptimisticRoomRef.current = null
      return
    }
    const chatRoomId = optimisticChatStartRoomId
    if (lastHandledOptimisticRoomRef.current === chatRoomId) return
    lastHandledOptimisticRoomRef.current = chatRoomId
    const result = moveChatBetweenStatuses(chatListByStatus, {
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
    if (result) {
      dispatch(replaceChatListByStatus(result.chatListByStatus))
      dispatch(adjustTotalsForMoveAction({ fromStatus: result.fromStatus, toStatus: result.toStatus }))
    } else {
      const fromSocket = (waitingChats ?? []).find(w => String(getRoomId(w)) === String(chatRoomId))
      if (fromSocket) {
        const activeList = chatListByStatus.ACTIVE ?? []
        const transformed = {
          ...fromSocket,
          status: 'ACTIVE',
          agent: createPlaceholderAgent(),
          startTime: new Date().toISOString()
        }
        const nextList = {
          ...chatListByStatus,
          ACTIVE: [...activeList, transformed],
          all: buildAllFromStatus({ ...chatListByStatus, ACTIVE: [...activeList, transformed] })
        }
        dispatch(replaceChatListByStatus(nextList))
        dispatch(
          mergeTotalElementsSlice({
            WAITING: Math.max(0, (totalElementsByStatus.WAITING ?? 0) - 1),
            ACTIVE: (totalElementsByStatus.ACTIVE ?? 0) + 1
          })
        )
      }
    }
  }, [optimisticChatStartRoomId, waitingChats, chatListByStatus, totalElementsByStatus, dispatch])

  // — Effect: 상담 종료 → ACTIVE → SUMMARY_WAITING 낙관적 업데이트 —
  useEffect(() => {
    if (!closedChatRoomId) {
      lastHandledClosedRoomRef.current = null
      return
    }
    if (lastHandledClosedRoomRef.current === closedChatRoomId) return
    lastHandledClosedRoomRef.current = closedChatRoomId
    const result = moveChatBetweenStatuses(chatListByStatus, {
      fromStatus: 'ACTIVE',
      toStatus: 'SUMMARY_WAITING',
      chatRoomId: closedChatRoomId,
      transform: chat => ({ ...chat, status: 'SUMMARY_WAITING' })
    })
    if (result) {
      dispatch(replaceChatListByStatus(result.chatListByStatus))
      dispatch(adjustTotalsForMoveAction({ fromStatus: result.fromStatus, toStatus: result.toStatus }))
    }
    onClosedChatRoomHandled?.()
  }, [closedChatRoomId, onClosedChatRoomHandled, chatListByStatus, dispatch])

  // — Effect: 상담 이관 성공 → ACTIVE/HOLD → SUMMARY_WAITING + Summary API 재호출 (afterAgent는 이관 다이얼로그에서만 세팅) —
  useEffect(() => {
    const chatRoomId = takeOverPayload?.chatRoomId
    if (!chatRoomId || brandIds.length === 0) {
      if (!chatRoomId) lastHandledTakeOverRoomRef.current = null
      return
    }
    if (lastHandledTakeOverRoomRef.current === chatRoomId) return
    lastHandledTakeOverRoomRef.current = chatRoomId
    const afterAgent = takeOverPayload?.afterAgent ?? null
    const takeOverMemo = takeOverPayload?.takeOverMemo ?? null
    const extra = { ...(afterAgent && { afterAgent }), ...(takeOverMemo != null && { takeOverMemo }) }
    const activeResult = moveChatBetweenStatuses(chatListByStatus, {
      fromStatus: 'ACTIVE',
      toStatus: 'SUMMARY_WAITING',
      chatRoomId,
      transform: chat => ({ ...chat, status: 'SUMMARY_WAITING', ...extra })
    })
    const moveResult =
      activeResult ||
      moveChatBetweenStatuses(chatListByStatus, {
        fromStatus: 'HOLD',
        toStatus: 'SUMMARY_WAITING',
        chatRoomId,
        transform: chat => ({ ...chat, status: 'SUMMARY_WAITING', ...extra })
      })
    if (moveResult) {
      dispatch(replaceChatListByStatus(moveResult.chatListByStatus))
      dispatch(adjustTotalsForMoveAction({ fromStatus: moveResult.fromStatus, toStatus: moveResult.toStatus }))
    }
    const brandIdsStr = brandIds.join(',')
    api
      .chatRoomList()
      .getSummaryChatRoomListByStatus({
        sendData: { brandIds: brandIdsStr, page: 1, size: PAGE_SIZE, status: 'WAIT' }
      })
      .then(res => {
        const list = getListFromRes(res, true)
        const normalizedList = list.map(item => ({ ...item, status: 'SUMMARY_WAITING' }))
        const total = getTotalFromRes(res, normalizedList.length)
        dispatch(setStatusListAndTotal({ status: 'SUMMARY_WAITING', list: normalizedList, total }))
        // API 응답에는 afterAgent가 없으므로, 이관 다이얼로그에서 세팅한 afterAgent/takeOverMemo를 해당 room에만 병합
        if (Object.keys(extra).length > 0) {
          dispatch(
            mergeRoomPayload({
              chatRoomId,
              payload: extra,
              statuses: ['SUMMARY_WAITING', 'TRANSFER']
            })
          )
        }
      })
      .catch(() => {})
      .finally(() => onTakeOverHandled?.())
  }, [
    takeOverPayload?.chatRoomId,
    takeOverPayload?.afterAgent,
    takeOverPayload?.takeOverMemo,
    brandIds.join(','),
    onTakeOverHandled,
    chatListByStatus,
    dispatch
  ])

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

  // — Derived: 탭 카운트 (WAITING/후처리/이관 탭은 병합 목록 길이 사용) —
  const statusCounts = useMemo(
    () =>
      Object.fromEntries(
        Object.keys(INITIAL_HAS_MORE_BY_STATUS).map(key => [
          key,
          key === 'WAITING'
            ? (chatListByStatusMerged.WAITING ?? []).length
            : key === 'TAKE_OVER_ROOM'
              ? (chatListByStatusMerged.TAKE_OVER_ROOM ?? []).length
              : (totalElementsByStatus[key] ?? (chatListByStatus[key] ?? []).length)
        ])
      ),
    [totalElementsByStatus, chatListByStatus, chatListByStatusMerged]
  )

  // 소켓 NEW_CHAT_MESSAGE(Redux) + API/클릭(로컬) 병합. 소켓이 true면 한 번이라도 카드 클릭했어도 새 메시지 도착 시 뱃지 표시되도록 Redux를 나중에 덮어씀.
  const effectiveNewMessageStatus = useMemo(() => {
    const fromRedux = Object.keys(newMessageRoomIds || {}).filter(k => newMessageRoomIds[k])
    const reduxTrue = Object.fromEntries(fromRedux.map(k => [k, true]))
    return { ...newMessageStatus, ...reduxTrue }
  }, [newMessageRoomIds, newMessageStatus])

  const newMessageCounts = useMemo(() => {
    const counts = {}
    STATUS_TAB_ITEMS.forEach(({ value }) => {
      if (value !== 'all') counts[value] = 0
    })
    STATUS_TAB_ITEMS.forEach(({ value }) => {
      if (value === 'all') return
      const list = chatListByStatusMerged[value] ?? []
      list.forEach(chat => {
        if (effectiveNewMessageStatus[chat.chatRoomId] === true) counts[value]++
      })
    })
    return counts
  }, [chatListByStatusMerged, effectiveNewMessageStatus])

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

  /** createDate(마지막 메시지/요청 시간) 기준 내림차순 정렬 - 최신이 위로 */
  const sortByCreateDateDesc = useCallback(arr => {
    if (!Array.isArray(arr) || arr.length === 0) return arr
    return [...arr].sort((a, b) => {
      const dateA = a?.lastMessageInfo?.createDate ?? a?.requestTime ?? ''
      const dateB = b?.lastMessageInfo?.createDate ?? b?.requestTime ?? ''
      return (dateB || '').localeCompare(dateA || '', undefined, { numeric: true })
    })
  }, [])

  /** 탭별 목록을 createDate 기준 내림차순으로 정렬한 맵 (활성/비활성 탭 모두 동일 순서 적용) */
  const sortedChatListByStatus = useMemo(() => {
    const next = {}
    Object.keys(chatListByStatusMerged || {}).forEach(key => {
      next[key] = sortByCreateDateDesc(chatListByStatusMerged[key] ?? [])
    })
    return next
  }, [chatListByStatusMerged, sortByCreateDateDesc])

  const filteredChatList = useMemo(() => {
    const list = sortedChatListByStatus[statusTabValue] ?? []
    if (statusTabValue === 'all') return applyAllTabFilters(list, { includeSearch: true })
    if (searchValue?.trim()) return performSearch(list, searchFilterSelectValue, searchValue)
    return list
  }, [sortedChatListByStatus, statusTabValue, applyAllTabFilters, searchValue, searchFilterSelectValue])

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

  const handleChatCardClick = useCallback(
    chatRoomId => {
      if (chatRoomId) {
        dispatch(clearNewMessageRoom(chatRoomId))
        setNewMessageStatus(prev => ({ ...prev, [chatRoomId]: false }))
      }
    },
    [dispatch]
  )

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
          dispatch(appendChatListForStatus({ status: tabValue, items: newList }))
          dispatch(setHasMoreForStatus({ status: tabValue, hasMore: newList.length >= ALL_TAB_PAGE_SIZE }))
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
          const normalizedList = newList.map(item => ({ ...item, status: tabValue }))
          dispatch(appendChatListForStatus({ status: tabValue, items: normalizedList }))
          dispatch(setHasMoreForStatus({ status: tabValue, hasMore: normalizedList.length >= PAGE_SIZE }))
        } else if (SUMMARY_API_STATUS_MAP[tabValue]) {
          const apiStatus = SUMMARY_API_STATUS_MAP[tabValue]
          const res = await api.chatRoomList().getSummaryChatRoomListByStatus({
            sendData: { brandIds: brandIdsStr, page: nextPage, size: PAGE_SIZE, status: apiStatus }
          })
          const newList = getListFromRes(res, true)
          const normalizedList = newList.map(item => ({ ...item, status: tabValue }))
          dispatch(appendChatListForStatus({ status: tabValue, items: normalizedList }))
          dispatch(setHasMoreForStatus({ status: tabValue, hasMore: normalizedList.length >= PAGE_SIZE }))
        }
        dispatch(setPageForStatus({ status: tabValue, page: nextPage }))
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
      endDateRange,
      dispatch
    ]
  )

  // — Return (WAITING 실시간 반영을 위해 병합 목록 노출, createDate 기준 정렬된 목록 전달) —
  return {
    mapChatToListItem,
    performSearch,
    formatDateToYYYYMMDD,
    brandSelectValue,
    chatListByStatus: sortedChatListByStatus,
    newMessageStatus: effectiveNewMessageStatus,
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
