'use client'

import { useState, useEffect, useMemo, useRef } from 'react'

import { Box } from '@mui/material'
import Grid from '@mui/material/Grid2'
import Card from '@mui/material/Card'
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import InputAdornment from '@mui/material/InputAdornment'
import StatusTabBox from '@/app/(dashboard)/consultation-desk/chat/_components/left-menu/ui/StatusTabBox'
import { SelectTwc } from '@/components/forms/SelectTwc'
import CustomTextField from '@/@core/components/mui/TextField'
import Button from '@mui/material/Button'
import ChatCard from './ui/ChatCard'
import LeftMenuHeader from './ui/LeftMenuHeader'
import FilterMenuCustom from './ui/FilterMenuCustom'

import AppReactDatepicker from '@/components/inputs/DatePicker/AppReactDatepicker'
import { mockChatData } from '@/app/(dashboard)/consultation-desk/chat/_components/shared/mockData'
import { mapChatToListItem } from '@/app/(dashboard)/consultation-desk/chat/_components/shared/selector'
import {
  formatDate,
  getDefaultDateRange,
  performSearch,
  filterByDateRange,
  filterByStatusFilter,
  filterByBrand,
  calculateStatusCounts,
  calculateNewMessageCounts
} from './shared/util'

// 검색 필터 선택 옵션
const SEARCH_FILTER_OPTIONS = [
  { id: 'userKey', name: '유저키' },
  { id: 'name', name: '이름' },
  { id: 'content', name: '상담 내용' },
  { id: 'counselor', name: '상담사' },
  { id: 'contact', name: '연락처' }
]

// 필터 메뉴 옵션
const FILTER_MENU_OPTIONS = [
  { id: 'waiting', name: '대기중' },
  { id: 'assign', name: '할당중' },
  { id: 'active', name: '상담중' },
  { id: 'hold', name: '보류중' },
  { id: 'summary_waiting', name: '후처리' },
  { id: 'completed', name: '상담 완료' },
  { id: 'take_over_room', name: '상담 이관' }
]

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

const LeftMenu = () => {
  // 지점 선택
  const [branchSelectValue, setBranchSelectValue] = useState([])

  // 상태 탭
  const [statusTabValue, setStatusTabValue] = useState('all')

  // 검색 필터 선택
  const [searchFilterSelectValue, setSearchFilterSelectValue] = useState('userKey')

  // 검색어
  const [searchValue, setSearchValue] = useState('')

  // 날짜 범위 선택 - 기본값: 오늘부터 1개월 전까지
  const defaultRange = getDefaultDateRange()
  const [startDateRange, setStartDateRange] = useState(defaultRange.start)
  const [endDateRange, setEndDateRange] = useState(defaultRange.end)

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

  // 새 메시지 상태 관리 (chatRoomId: boolean)
  // 초기값: 목데이터에서 newMessage가 true인 채팅방들
  const [newMessageStatus, setNewMessageStatus] = useState(() => {
    const initialStatus = {}
    mockChatData.data.forEach(chat => {
      if (chat.newMessage && chat.chatRoomId) {
        initialStatus[chat.chatRoomId] = true
      }
    })
    return initialStatus
  })

  // 브랜드 필터링된 기본 데이터
  const brandFilteredData = useMemo(() => {
    return filterByBrand(mockChatData.data, branchSelectValue)
  }, [branchSelectValue])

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
  const statusTabListBase = [
    { value: 'all', label: '전체', count: statusCounts.all },
    { value: 'ASSIGN', label: '할당', count: statusCounts.ASSIGN },
    { value: 'ACTIVE', label: '상담중', count: statusCounts.ACTIVE },
    { value: 'HOLD', label: '보류', count: statusCounts.HOLD },
    { value: 'SUMMARY_WAITING', label: '후처리', count: statusCounts.SUMMARY_WAITING },
    { value: 'COMPLETED', label: '완료', count: statusCounts.COMPLETED },
    { value: 'TAKE_OVER_ROOM', label: '이관', count: statusCounts.TAKE_OVER_ROOM }
  ]

  // 전체 탭의 필터링된 개수 계산 (브랜드, 날짜, 필터, 검색 적용)
  const allTabFilteredCount = useMemo(() => {
    let result = brandFilteredData

    // 날짜 범위 필터링
    if (startDateRange && endDateRange) {
      result = filterByDateRange(result, startDateRange, endDateRange)
    }

    // 필터 메뉴 필터링
    if (filterSelectValue) {
      result = filterByStatusFilter(result, filterSelectValue, FILTER_MENU_OPTIONS)
    }

    // 검색 필터링
    if (searchValue && searchValue.trim() !== '') {
      result = performSearch(result, searchFilterSelectValue, searchValue)
    }

    return result.length
  }, [brandFilteredData, searchValue, searchFilterSelectValue, startDateRange, endDateRange, filterSelectValue])

  // 탭별 필터링된 채팅 리스트
  const filteredChatList = useMemo(() => {
    let result = brandFilteredData

    // 상태 탭 필터링
    if (statusTabValue !== 'all') {
      result = result.filter(chat => chat.status === statusTabValue)
    }

    // 날짜 범위 필터링 - 전체 탭일 때만 적용
    if (statusTabValue === 'all' && startDateRange && endDateRange) {
      result = filterByDateRange(result, startDateRange, endDateRange)
    }

    // 필터 메뉴 필터링 - 전체 탭일 때만 적용
    if (statusTabValue === 'all' && filterSelectValue) {
      result = filterByStatusFilter(result, filterSelectValue, FILTER_MENU_OPTIONS)
    }

    // 검색 필터링
    if (searchValue && searchValue.trim() !== '') {
      result = performSearch(result, searchFilterSelectValue, searchValue)
    }

    return result
  }, [
    brandFilteredData,
    statusTabValue,
    searchValue,
    searchFilterSelectValue,
    startDateRange,
    endDateRange,
    filterSelectValue
  ])

  // 상태 탭 리스트 (전체 탭은 실제 필터링된 결과 개수 사용, 배지는 새 메시지 개수로 동적 계산)
  const statusTabList = useMemo(() => {
    return statusTabListBase.map(tab => {
      if (tab.value === 'all') {
        // 전체 탭의 경우 전체 탭 필터링 결과 개수 사용, 배지는 표시하지 않음
        return { ...tab, count: allTabFilteredCount }
      }

      // 각 상태 탭의 배지는 해당 상태의 새 메시지가 1개 이상일 때 표시
      const newMessageCount = newMessageCounts[tab.value] || 0
      return {
        ...tab,
        badge: newMessageCount > 0
      }
    })
  }, [statusTabListBase, allTabFilteredCount, newMessageCounts])

  // 지점 선택 변경 핸들러
  const handleBranchSelectChange = data => {
    if (data && data.select) {
      setBranchSelectValue(Array.isArray(data.select) ? data.select : [])
    }
  }

  // 상태 탭 변경 핸들러
  const handleStatusTabChange = newValue => {
    setStatusTabValue(newValue)
  }

  // 검색 필터 선택 변경 핸들러
  const handleSearchFilterSelectChange = data => {
    if (data && data.select) {
      setSearchFilterSelectValue(data.select)
      // 검색 필터 변경 시 검색어 초기화
      setSearchValue('')
    }
  }

  // 검색어 입력 변경 핸들러
  const handleSearchValueChange = event => {
    setSearchValue(event.target.value)
  }

  // 검색 버튼 클릭 핸들러 (리프레시 버튼)
  const handleRefreshButtonClick = () => {
    // 검색어 초기화
    setSearchValue('')
    // 검색 필터를 기본값으로 초기화 (userKey)
    setSearchFilterSelectValue('userKey')
    // 상태 탭은 현재 선택된 값 유지
  }

  // 날짜 범위 변경 핸들러
  const handleOnChangeRange = dates => {
    const [start, end] = dates
    setStartDateRange(start)
    setEndDateRange(end)
    // 필터링은 filteredChatList useMemo에서 자동으로 처리됨
  }

  // 필터 메뉴 열기/닫기 핸들러
  const handleFilterMenuClick = event => {
    setFilterMenuAnchorEl(event.currentTarget)
  }

  const handleFilterMenuClose = () => {
    setFilterMenuAnchorEl(null)
  }

  // 필터 선택 변경 핸들러
  const handleFilterSelectChange = data => {
    if (data && data.filter) {
      const newValue = Array.isArray(data.filter) ? data.filter : []
      setFilterSelectValue(newValue)
      // 필터링은 filteredChatList useMemo에서 자동으로 처리됨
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
    <Card sx={{ width: '360px', height: '100%' }}>
      <Grid container>
        <Grid size={12}>
          <LeftMenuHeader
            branchSelectValue={branchSelectValue}
            onBranchSelectChange={handleBranchSelectChange}
            onActionButtonClick={handleRefreshButtonClick}
          />
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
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
                  ...(statusTabValue !== 'all' && { paddingBottom: '10px' })
                }}
              >
                <Box sx={{ width: '100%', overflow: 'visible' }}>
                  <StatusTabBox tabList={statusTabList} activeTab={statusTabValue} onChange={handleStatusTabChange} />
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
                        callbackData={handleSearchFilterSelectChange}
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
                        placeholder='검색어 입력'
                        value={searchValue}
                        onChange={handleSearchValueChange}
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
                          <CustomIconButton icon='tabler-filter' onClick={handleFilterMenuClick} />
                          <FilterMenuCustom
                            listData={{
                              id: 'filter',
                              data: FILTER_MENU_OPTIONS
                            }}
                            value={filterSelectValue}
                            useAll={true}
                            anchorEl={filterMenuAnchorEl}
                            open={isFilterMenuOpen}
                            onClose={handleFilterMenuClose}
                            callbackData={handleFilterSelectChange}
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
              {statusTabList.map(tab => (
                <TabPanel key={tab.value} value={tab.value}>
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
            </TabContext>
          </Box>
        </Grid>
      </Grid>
    </Card>
  )
}

export default LeftMenu
