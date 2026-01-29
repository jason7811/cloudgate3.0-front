'use client'

import { useState, useEffect, useMemo, useRef, useCallback } from 'react'

import { Box } from '@mui/material'
import Grid from '@mui/material/Grid2'
import Card from '@mui/material/Card'
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import InputAdornment from '@mui/material/InputAdornment'
import Button from '@mui/material/Button'

import { SelectTwc } from '@/components/forms/SelectTwc'
import CustomTextField from '@/@core/components/mui/TextField'
import AppReactDatepicker from '@/components/inputs/DatePicker/AppReactDatepicker'

import {
  mapChatToListItem,
  mockChatData,
  mockWaitData
} from '@/app/(dashboard)/consultation-desk/chat/_components/shared'
import {
  formatDate,
  getDefaultDateRange,
  performSearch,
  filterByDateRange,
  filterByStatusFilter,
  filterByBrand,
  calculateStatusCounts
} from './shared'
import { SEARCH_FILTER_OPTIONS, FILTER_MENU_OPTIONS } from './shared'
import { StatusTabBox, LeftMenuHeader, FilterMenuCustom, ChatCard } from './ui'

// 정사각형 아이콘 버튼 컴포넌트
const CustomIconButton = ({ color = 'secondary', variant = 'outlined', size = 'small', onClick, icon }) => {
  return (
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
}

const LeftMenu = ({ allChatData: propAllChatData }) => {
  // 지점 선택
  const [brandSelectValue, setBrandSelectValue] = useState([])

  // 상태 탭
  const [statusTabValue, setStatusTabValue] = useState('all')

  // 검색 필터 선택
  const [searchFilterSelectValue, setSearchFilterSelectValue] = useState('userKey')

  // 검색어 필터링 값 (엔터 입력 시 업데이트)
  const [searchValue, setSearchValue] = useState('')
  const searchInputRef = useRef(null)

  // 날짜 범위 선택 - 기본값: 오늘부터 1개월 전까지
  // 초기값을 함수로 전달하여 컴포넌트 마운트 시 한 번만 계산되도록 함
  const [startDateRange, setStartDateRange] = useState(() => {
    const defaultRange = getDefaultDateRange()
    return defaultRange.start
  })
  const [endDateRange, setEndDateRange] = useState(() => {
    const defaultRange = getDefaultDateRange()
    return defaultRange.end
  })

  // 날짜 선택기 영역 열림/닫힘 상태
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)

  // 날짜 선택기 ref
  const datePickerRef = useRef(null)

  // 필터 메뉴 상태
  const [filterMenuAnchorEl, setFilterMenuAnchorEl] = useState(null)
  const isFilterMenuOpen = Boolean(filterMenuAnchorEl)

  // 필터 선택 값 - 기본값: 전체 선택
  const defaultFilterSelectValue = useMemo(() => {
    return FILTER_MENU_OPTIONS.map(option => String(option.id))
  }, [])

  // 필터 선택 값
  const [filterSelectValue, setFilterSelectValue] = useState(defaultFilterSelectValue)

  // 새 메시지 상태 관리 (chatRoomId: boolean) - badge 표시 여부 결정
  // 초기값: 목데이터에서 newMessage가 true인 채팅방들
  const [newMessageStatus, setNewMessageStatus] = useState(() => {
    const initialStatus = {}
    const allChatData = propAllChatData || [...mockChatData.data, ...mockWaitData.data]
    allChatData.forEach(chat => {
      if (chat.newMessage && chat.chatRoomId) {
        initialStatus[chat.chatRoomId] = true
      }
    })
    return initialStatus
  })

  // 탭 변경 시 검색어 및 검색 필터 초기화
  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.value = ''
    }
    setSearchValue('')
    setSearchFilterSelectValue('userKey')
  }, [statusTabValue])

  // 브랜드 필터링된 기본 데이터 (일반 채팅 + 대기중 데이터)
  const brandFilteredData = useMemo(() => {
    const allChatData = propAllChatData || [...mockChatData.data, ...mockWaitData.data]
    return filterByBrand(allChatData, brandSelectValue)
  }, [propAllChatData, brandSelectValue])

  // 상태별 카운트 계산 (브랜드 필터링 적용)
  const statusCounts = useMemo(() => calculateStatusCounts(brandFilteredData), [brandFilteredData])

  // 상태별 새 메시지 개수 계산 (newMessageStatus 상태 사용)
  const newMessageCounts = useMemo(() => {
    const counts = {
      ASSIGN: 0,
      ACTIVE: 0,
      HOLD: 0,
      SUMMARY_WAITING: 0,
      COMPLETED: 0,
      TAKE_OVER_ROOM: 0,
      WAITING: 0
    }

    brandFilteredData.forEach(chat => {
      const status = chat.status
      const chatRoomId = chat.chatRoomId
      const hasNewMessage = newMessageStatus[chatRoomId] === true

      if (status && counts.hasOwnProperty(status) && hasNewMessage) {
        counts[status]++
      }
    })

    return counts
  }, [brandFilteredData, newMessageStatus])

  // 상태 탭 리스트 (고정값, 배지는 동적으로 계산)
  const statusTabListBase = useMemo(
    () => [
      { value: 'all', label: '전체', count: statusCounts.all },
      { value: 'ASSIGN', label: '할당', count: statusCounts.ASSIGN },
      { value: 'ACTIVE', label: '상담중', count: statusCounts.ACTIVE },
      { value: 'HOLD', label: '보류', count: statusCounts.HOLD },
      { value: 'SUMMARY_WAITING', label: '후처리', count: statusCounts.SUMMARY_WAITING },
      { value: 'COMPLETED', label: '완료', count: statusCounts.COMPLETED },
      { value: 'TAKE_OVER_ROOM', label: '이관', count: statusCounts.TAKE_OVER_ROOM }
      //{ value: 'WAITING', label: '대기중', count: statusCounts.WAITING }
    ],
    [statusCounts]
  )

  /**
   * "전체 탭" 숫자 계산 전용 필터링
   * - 현재 선택된 탭(statusTabValue)이 무엇이든 상관없이
   * - 전체 탭에서 설정한 날짜/필터(그리고 옵션에 따라 검색) 기준으로만 계산
   *
   * 목적: 다른 탭으로 이동해도 "전체" 탭에 표시되는 숫자가 풀리지 않도록 유지
   */
  const applyAllTabFilters = useCallback(
    (data, options = {}) => {
      const { includeSearch = false } = options
      let result = data

      if (startDateRange && endDateRange) {
        result = filterByDateRange(result, startDateRange, endDateRange)
      }
      // 아무 것도 선택하지 않으면 빈 배열을 반환해야 하므로(=전체 해제),
      // 길이 체크 없이 항상 filterByStatusFilter를 적용한다.
      result = filterByStatusFilter(result, filterSelectValue, FILTER_MENU_OPTIONS)
      if (includeSearch && searchValue?.trim()) {
        result = performSearch(result, searchFilterSelectValue, searchValue)
      }

      return result
    },
    [startDateRange, endDateRange, filterSelectValue, searchValue, searchFilterSelectValue]
  )

  // 공통 필터링 로직
  const applyFilters = useCallback(
    (data, options = {}) => {
      const { includeStatusFilter = false, includeSearch = true } = options
      let result = data

      // 탭 박스 상태 필터링 (전체 탭일 때만 필터링 제외)
      if (includeStatusFilter && statusTabValue !== 'all') {
        result = result.filter(chat => chat.status === statusTabValue)
      }

      // 전체 탭일 때만 날짜 범위 필터링
      const isAllTab = statusTabValue === 'all'
      // 전체 탭일 때만 날짜 범위 필터링
      if (isAllTab && startDateRange && endDateRange) {
        result = filterByDateRange(result, startDateRange, endDateRange)
      }
      // 전체 탭일 때만 필터 메뉴 필터링
      if (isAllTab) {
        // 아무 것도 선택하지 않으면 빈 배열을 반환해야 하므로(=전체 해제),
        // 길이 체크 없이 항상 filterByStatusFilter를 적용한다.
        result = filterByStatusFilter(result, filterSelectValue, FILTER_MENU_OPTIONS)
      }
      // 검색 필터링
      if (includeSearch && searchValue?.trim()) {
        result = performSearch(result, searchFilterSelectValue, searchValue)
      }

      return result
    },
    [statusTabValue, startDateRange, endDateRange, filterSelectValue, searchValue, searchFilterSelectValue]
  )

  // StatusTabBox의 '전체' 탭 필터링된 개수 계산 (검색 제외)
  const allTabFilteredCount = useMemo(
    () => applyAllTabFilters(brandFilteredData, { includeSearch: false }).length,
    [brandFilteredData, applyAllTabFilters]
  )

  // StatusTabBox의 각 탭별 필터링된 채팅 리스트 계산 (검색 포함)
  const filteredChatList = useMemo(
    () => applyFilters(brandFilteredData, { includeStatusFilter: true, includeSearch: true }),
    [brandFilteredData, applyFilters]
  )

  // 상태 탭 리스트 (배지 포함)
  const statusTabList = useMemo(
    () =>
      statusTabListBase.map(tab => {
        if (tab.value === 'all') {
          return { ...tab, count: allTabFilteredCount }
        }
        return { ...tab, badge: (newMessageCounts[tab.value] || 0) > 0 }
      }),
    [statusTabListBase, allTabFilteredCount, newMessageCounts]
  )

  /**
   * 선택 변경 핸들러 (타입별 처리)
   * @param {string} type - 'brand' | 'searchFilter' | 'filter'
   */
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
    setSearchFilterSelectValue('userKey')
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

  /**
   * 필터 메뉴 열기/닫기 핸들러
   * @param {Event} event
   * @param {string} action - 'open' | 'close'
   */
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
                                      ? `${formatDate(startDateRange)} ~ ${formatDate(endDateRange)}`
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
                {statusTabList.map(tab => (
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
                      {filteredChatList.map(chat => {
                        const chatListItem = mapChatToListItem(chat)
                        // newMessageStatus를 반영하여 hasNewMessage 업데이트
                        const updatedChatListItem = {
                          ...chatListItem,
                          hasNewMessage: newMessageStatus[chatListItem.id] === true
                        }
                        return (
                          <ChatCard
                            key={chatListItem.id}
                            data={updatedChatListItem}
                            onClick={() => handleChatCardClick(chatListItem.id)}
                          />
                        )
                      })}
                    </Box>
                  </TabPanel>
                ))}
              </Box>
            </TabContext>
          </Box>
        </Grid>
      </Grid>
    </Card>
  )
}

export default LeftMenu
