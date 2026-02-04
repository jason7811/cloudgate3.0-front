'use client'

import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { useSelector } from 'react-redux'

import { Box, Typography } from '@mui/material'
import Grid from '@mui/material/Grid2'
import Card from '@mui/material/Card'
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import InputAdornment from '@mui/material/InputAdornment'
import Button from '@mui/material/Button'

import { SelectTwc } from '@/components/forms/SelectTwc'
import CustomTextField from '@/@core/components/mui/TextField'
import AppReactDatepicker from '@/components/inputs/DatePicker/AppReactDatepicker'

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
import { StatusTabBox, LeftMenuHeader, FilterMenuCustom, ChatCard } from './ui'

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

/** 정사각형 아이콘 버튼 (검색/필터/날짜 등 액션용) */
const CustomIconButton = ({ color = 'secondary', variant = 'outlined', size = 'small', onClick, icon }) => (
  <Button
    color={color}
    variant={variant}
    size={size}
    onClick={onClick}
    sx={{ minWidth: '30px', width: '30px', height: '30px', p: 0, borderRadius: '6px' }}
  >
    <i className={icon} style={{ fontSize: '20px' }} />
  </Button>
)

const LeftMenu = ({
  selectedChatRoomId,
  optimisticChatStartRoomId,
  onOptimisticChatStartApplied,
  onSelectChatRoom,
  closedChatRoomId,
  onClosedChatRoomHandled,
  onChatRoomClosedFromCard
}) => {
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

  const brandInfosFromStore = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? null)

  // 스토어 브랜드 정보 준비 시, 아직 선택이 비어 있으면 전체 브랜드로 초기화 → 채팅 리스트 API 호출 보장
  useEffect(() => {
    if (
      !brandInfosFromStore ||
      !Array.isArray(brandInfosFromStore) ||
      brandInfosFromStore.length === 0 ||
      brandSelectValue.length > 0
    ) {
      return
    }
    const allBrandIds = brandInfosFromStore.map(brand => String(brand.id))
    setBrandSelectValue(allBrandIds)
  }, [brandInfosFromStore, brandSelectValue.length])

  // — Effects: 브랜드 변경 시 목록 재조회 —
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
    // optimisticChatStartRoomId 클리어는 ChatSection에서 roomDetail 로드 후 수행 (ChatNavbar에 상담중 표시 유지)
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
      // 아무 것도 선택하지 않으면 빈 배열을 반환해야 하므로(=전체 해제),
      // 길이 체크 없이 항상 filterByStatusFilter를 적용한다.
      result = filterByStatusFilter(result, filterSelectValue, FILTER_MENU_OPTIONS, FILTER_ID_TO_STATUS)
      if (includeSearch && searchValue?.trim()) {
        result = performSearch(result, searchFilterSelectValue, searchValue)
      }

      return result
    },
    [startDateRange, endDateRange, filterSelectValue, searchValue, searchFilterSelectValue]
  )

  // 현재 탭에 표시할 리스트: 전체 탭은 날짜·필터·검색 적용, 그 외 탭은 검색만 적용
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

  // 상태 탭 리스트 (배지 포함) - 각 탭 count는 API totalElements 사용
  const statusTabList = useMemo(
    () =>
      statusTabListBase.map(tab => {
        if (tab.value === 'all') {
          return { ...tab }
        }
        return { ...tab, badge: (newMessageCounts[tab.value] || 0) > 0 }
      }),
    [statusTabListBase, newMessageCounts]
  )

  // — Handlers —
  const handleSelectChange = (type, data) => {
    switch (type) {
      case 'brand':
        if (data?.select) {
          setBrandSelectValue(Array.isArray(data.select) ? data.select : [])
        }
        break
      case 'searchFilter':
        if (data?.select) {
          setSearchFilterSelectValue(data.select)
          if (searchInputRef.current) {
            searchInputRef.current.value = ''
          }
          setSearchValue('')
        }
        break
      case 'filter':
        if (data?.filter) {
          setFilterSelectValue(Array.isArray(data.filter) ? data.filter : [])
        }
        break
    }
  }

  // 검색 초기화 핸들러
  const handleRefreshButtonClick = () => {
    if (searchInputRef.current) {
      searchInputRef.current.value = ''
    }
    setSearchValue('')
    setSearchFilterSelectValue('name')
  }

  // 검색어 엔터 입력 핸들러
  const handleSearchKeyDown = event => {
    if (event.key === 'Enter') {
      const inputValue = event.target.value?.trim() || ''
      setSearchValue(inputValue)
    }
  }

  // 날짜 범위 변경 핸들러
  const handleOnChangeRange = dates => {
    const [start, end] = dates
    setStartDateRange(start)
    setEndDateRange(end)
  }

  const handleFilterMenuToggle = (event, action = 'close') => {
    if (action === 'open' && event) {
      setFilterMenuAnchorEl(event.currentTarget)
    } else {
      setFilterMenuAnchorEl(null)
    }
  }

  // ChatCard 클릭 핸들러 - 새 메시지 플래그 제거
  const handleChatCardClick = chatRoomId => {
    if (chatRoomId) {
      setNewMessageStatus(prev => ({
        ...prev,
        [chatRoomId]: false
      }))
    }
  }

  // 모든 탭 공통 더보기: 다음 페이지 호출 후 해당 탭 리스트에 append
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
          setChatListByStatus(prev => ({
            ...prev,
            all: [...(prev.all ?? []), ...newList]
          }))
          setHasMoreByStatus(prev => ({
            ...prev,
            all: newList.length >= ALL_TAB_PAGE_SIZE
          }))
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
          setChatListByStatus(prev => ({
            ...prev,
            [tabValue]: [...(prev[tabValue] ?? []), ...newList]
          }))
          setHasMoreByStatus(prev => ({
            ...prev,
            [tabValue]: newList.length >= PAGE_SIZE
          }))
        } else if (SUMMARY_API_STATUS_MAP[tabValue]) {
          const apiStatus = SUMMARY_API_STATUS_MAP[tabValue]
          const res = await api.chatRoomList().getSummaryChatRoomListByStatus({
            sendData: {
              brandIds: brandIdsStr,
              page: nextPage,
              size: PAGE_SIZE,
              status: apiStatus
            }
          })
          const newList = getListFromRes(res, true)
          setChatListByStatus(prev => ({
            ...prev,
            [tabValue]: [...(prev[tabValue] ?? []), ...newList]
          }))
          setHasMoreByStatus(prev => ({
            ...prev,
            [tabValue]: newList.length >= PAGE_SIZE
          }))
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

  return (
    <Card sx={{ width: '360px', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Grid container sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        <Grid size={12} sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
          <Box sx={{ flexShrink: 0 }}>
            <LeftMenuHeader
              brandSelectValue={brandSelectValue}
              onBrandSelectChange={data => handleSelectChange('brand', data)}
              onActionButtonClick={handleRefreshButtonClick}
            />
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
            <TabContext value={statusTabValue}>
              <Box
                borderBottom={1}
                borderColor='divider'
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  px: '12px',
                  gap: '10px',
                  overflow: 'visible',
                  paddingTop: '6px',
                  flexShrink: 0,
                  ...(statusTabValue !== 'all' && { paddingBottom: '10px' })
                }}
              >
                <Box sx={{ width: '100%', overflow: 'visible' }}>
                  <StatusTabBox tabList={statusTabList} activeTab={statusTabValue} onChange={setStatusTabValue} />
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  <Box
                    sx={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'center',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <Box
                      sx={{
                        flexShrink: 0,
                        '& .MuiInputBase-root': { height: '30px', minHeight: '30px', width: '110px' }
                      }}
                    >
                      <SelectTwc
                        listData={{
                          id: 'select',
                          data: SEARCH_FILTER_OPTIONS
                        }}
                        value={searchFilterSelectValue}
                        callbackData={data => handleSelectChange('searchFilter', data)}
                      />
                    </Box>
                    <Box
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        '& .MuiInputBase-root': { height: '30px', minHeight: '30px' },
                        '& .MuiInputBase-inputAdornedStart': {
                          paddingInlineStart: '8px !important'
                        }
                      }}
                    >
                      <CustomTextField
                        inputRef={searchInputRef}
                        placeholder='검색어 입력'
                        onKeyDown={handleSearchKeyDown}
                        fullWidth
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position='start'>
                              <i className='tabler-search' style={{ color: 'var(--mui-palette-text-secondary)' }} />
                            </InputAdornment>
                          )
                        }}
                      />
                    </Box>
                    <CustomIconButton
                      color='secondary'
                      variant='outlined'
                      size='small'
                      onClick={handleRefreshButtonClick}
                      icon='tabler-refresh'
                    />
                  </Box>
                  {/* 날짜 선택기 영역 - 전체 탭일 때만 표시 */}
                  {statusTabValue === 'all' && (
                    <>
                      {isDatePickerOpen && (
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: '5px',
                            pt: '5px',
                            flexShrink: 0,
                            width: '100%',
                            '& .MuiInputBase-root': { height: '30px', minHeight: '30px' }
                          }}
                        >
                          <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
                            <AppReactDatepicker
                              ref={datePickerRef}
                              selectsRange
                              monthsShown={2}
                              endDate={endDateRange}
                              selected={startDateRange}
                              startDate={startDateRange}
                              shouldCloseOnSelect={true}
                              id='date-range-picker-months'
                              onChange={handleOnChangeRange}
                              dateFormat='yyyy-MM-dd'
                              customInput={
                                <CustomTextField
                                  fullWidth
                                  placeholder='검색 기간'
                                  value={
                                    startDateRange && endDateRange
                                      ? `${formatDateToYYYYMMDD(startDateRange)} ~ ${formatDateToYYYYMMDD(endDateRange)}`
                                      : ''
                                  }
                                />
                              }
                            />
                          </Box>
                          <CustomIconButton
                            icon='tabler-calendar'
                            onClick={() => {
                              // react-datepicker의 내부 input 요소를 클릭하여 날짜 선택기 열기
                              if (datePickerRef.current) {
                                const input = datePickerRef.current.input
                                if (input) {
                                  input.click()
                                }
                              }
                            }}
                          />
                          <CustomIconButton icon='tabler-filter' onClick={e => handleFilterMenuToggle(e, 'open')} />
                          <FilterMenuCustom
                            listData={{
                              id: 'filter',
                              data: FILTER_MENU_OPTIONS
                            }}
                            value={filterSelectValue}
                            useAll={true}
                            anchorEl={filterMenuAnchorEl}
                            open={isFilterMenuOpen}
                            onClose={() => handleFilterMenuToggle(null, 'close')}
                            callbackData={data => handleSelectChange('filter', data)}
                          />
                        </Box>
                      )}
                      {/* 토글 버튼 */}
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          height: '30px',
                          width: '100%',
                          cursor: 'pointer'
                        }}
                        onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
                      >
                        <i
                          className={isDatePickerOpen ? 'tabler-chevron-up' : 'tabler-chevron-down'}
                          style={{ fontSize: '20px', color: 'var(--mui-palette-text-secondary)' }}
                        />
                      </Box>
                    </>
                  )}
                </Box>
              </Box>
              <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
                {statusTabList.map(tab => {
                  const isActiveTab = tab.value === statusTabValue
                  const tabLoading = loadingByStatus[tab.value]
                  const tabError = errorByStatus[tab.value]
                  const listForTab = isActiveTab
                    ? filteredChatList
                    : searchValue?.trim()
                      ? performSearch(chatListByStatus[tab.value] ?? [], searchFilterSelectValue, searchValue)
                      : (chatListByStatus[tab.value] ?? [])
                  return (
                    <TabPanel
                      key={tab.value}
                      value={tab.value}
                      sx={{
                        height: '100%',
                        overflowY: 'auto',
                        p: 0,
                        '&[hidden]': {
                          display: 'none'
                        }
                      }}
                    >
                      <Box sx={{ display: 'flex', flexDirection: 'column', py: '10px', px: '12px' }}>
                        {tabLoading ? (
                          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <Typography variant='body2' color='text.secondary'>
                              로딩 중...
                            </Typography>
                          </Box>
                        ) : tabError ? (
                          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <Typography variant='body2' color='error'>
                              목록을 불러오지 못했습니다.
                            </Typography>
                          </Box>
                        ) : (
                          <>
                            {listForTab.map(chat => {
                              const chatListItem = mapChatToListItem(chat)
                              const updatedChatListItem = {
                                ...chatListItem,
                                hasNewMessage: newMessageStatus[chatListItem.id] === true
                              }
                              return (
                                <ChatCard
                                  key={chatListItem.id}
                                  data={updatedChatListItem}
                                  isSelected={
                                    selectedChatRoomId != null && String(selectedChatRoomId) === String(chatListItem.id)
                                  }
                                  onClick={() => {
                                    handleChatCardClick(chatListItem.id)
                                    onSelectChatRoom?.(chatListItem.id)
                                  }}
                                  onChatRoomClosed={onChatRoomClosedFromCard}
                                />
                              )
                            })}
                            {hasMoreByStatus[tab.value] && listForTab.length > 0 && (
                              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                                <Button
                                  variant='outlined'
                                  color='secondary'
                                  size='small'
                                  disabled={loadingMoreByStatus[tab.value]}
                                  onClick={() => handleLoadMore(tab.value)}
                                >
                                  {loadingMoreByStatus[tab.value] ? '로딩 중...' : '더보기'}
                                </Button>
                              </Box>
                            )}
                          </>
                        )}
                      </Box>
                    </TabPanel>
                  )
                })}
              </Box>
            </TabContext>
          </Box>
        </Grid>
      </Grid>
    </Card>
  )
}

export default LeftMenu
