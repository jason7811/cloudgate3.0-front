'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { useSelector } from 'react-redux'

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
import FilterMenuCustom from '../shared/FilterMenuCustom'

import AppReactDatepicker from '@/components/inputs/DatePicker/AppReactDatepicker'
import { mockChatData } from '@/app/(dashboard)/consultation-desk/chat/_components/shared/mockData'
import { mapChatToListItem } from '@/app/(dashboard)/consultation-desk/chat/_components/shared/selector'

const LeftMenu = () => {
  // 지점 선택
  const [branchSelectValue, setBranchSelectValue] = useState([])

  // 상태 탭
  const [statusTabValue, setStatusTabValue] = useState('all')

  // 검색 필터 선택
  const [searchFilterSelectValue, setSearchFilterSelectValue] = useState('userKey')

  // 검색어 입력 (임시)
  const [searchInputValue, setSearchInputValue] = useState('')

  // 실제 검색에 사용되는 검색어
  const [searchValue, setSearchValue] = useState('')

  // 날짜 범위 선택 - 기본값: 오늘부터 1개월 전까지
  const getDefaultDateRange = () => {
    const today = new Date()
    const oneMonthAgo = new Date()
    oneMonthAgo.setMonth(today.getMonth() - 1)

    return {
      start: oneMonthAgo,
      end: today
    }
  }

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

  const brandInfosFromStore = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? null)

  // 검색 필터 선택 옵션
  const searchFilterSelectOptions = [
    { id: 'userKey', name: '유저키' },
    { id: 'name', name: '이름' },
    { id: 'content', name: '상담 내용' },
    { id: 'counselor', name: '상담사' },
    { id: 'contact', name: '연락처' }
  ]

  // 필터 메뉴 옵션
  const filterMenuOptions = [
    { id: 'waiting', name: '대기중' },
    { id: 'assign', name: '할당중' },
    { id: 'active', name: '상담중' },
    { id: 'hold', name: '보류중' },
    { id: 'summary_waiting', name: '후처리' },
    { id: 'completed', name: '상담 완료' },
    { id: 'take_over_room', name: '상담 이관' }
  ]

  // 필터 선택 값 - 기본값: 전체 선택
  const defaultFilterSelectValue = useMemo(() => {
    return filterMenuOptions.map(option => String(option.id))
  }, [])

  // 필터 선택 값
  const [filterSelectValue, setFilterSelectValue] = useState(defaultFilterSelectValue)

  // 상태별 카운트 계산
  const statusCounts = useMemo(() => {
    const counts = {
      all: mockChatData.data.length,
      ASSIGN: 0,
      ACTIVE: 0,
      HOLD: 0,
      SUMMARY_WAITING: 0,
      COMPLETED: 0,
      TAKE_OVER_ROOM: 0,
      WAITING: 0
    }

    mockChatData.data.forEach(chat => {
      const status = chat.status
      if (status && counts.hasOwnProperty(status)) {
        counts[status]++
      }
    })

    return counts
  }, [])

  // 상태 탭 리스트 (임시로 기본값 사용, filteredChatList 이후에 업데이트)
  const statusTabListBase = [
    { value: 'all', label: '전체', count: statusCounts.all },
    { value: 'ASSIGN', label: '할당', count: statusCounts.ASSIGN },
    { value: 'ACTIVE', label: '상담중', count: statusCounts.ACTIVE, badge: statusCounts.ACTIVE > 0 },
    { value: 'HOLD', label: '보류', count: statusCounts.HOLD },
    { value: 'SUMMARY_WAITING', label: '후처리', count: statusCounts.SUMMARY_WAITING },
    { value: 'COMPLETED', label: '완료', count: statusCounts.COMPLETED },
    { value: 'TAKE_OVER_ROOM', label: '이관', count: statusCounts.TAKE_OVER_ROOM }
  ]

  // 날짜 포맷팅 함수
  const formatDate = date => {
    if (!date) return ''
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  // 검색 실행 함수
  //* 상담 내용 검색은 어떤 필드에서 검색해야 할지 모르겠어서 우선 lastMessageInfo에서 검색하도록 구현함.
  const performSearch = (chatList, searchFilter, searchTerm) => {
    if (!searchTerm || searchTerm.trim() === '') {
      return chatList
    }

    const searchTermLower = searchTerm.toLowerCase().trim()

    return chatList.filter(chat => {
      switch (searchFilter) {
        case 'userKey':
          return chat.customer?.userKey?.toLowerCase().includes(searchTermLower) || false
        case 'name':
          return chat.customer?.name?.toLowerCase().includes(searchTermLower) || false
        case 'content':
          return chat.lastMessageInfo?.content?.toLowerCase().includes(searchTermLower) || false
        case 'counselor':
          const agentName = chat.afterAgent?.name || chat.agent?.name || ''
          return agentName.toLowerCase().includes(searchTermLower)
        case 'contact':
          return chat.customer?.phoneNumber?.includes(searchTerm) || false
        default:
          return true
      }
    })
  }

  // 날짜 범위 필터링 함수
  const filterByDateRange = (chatList, startDate, endDate) => {
    if (!startDate || !endDate) {
      return chatList
    }

    // 시작 날짜의 시작 시간 (00:00:00)
    const startDateTime = new Date(startDate)
    startDateTime.setHours(0, 0, 0, 0)

    // 종료 날짜의 끝 시간 (23:59:59)
    const endDateTime = new Date(endDate)
    endDateTime.setHours(23, 59, 59, 999)

    return chatList.filter(chat => {
      // createDate 또는 requestTime을 기준으로 필터링
      const chatDateStr = chat.createDate || chat.requestTime
      if (!chatDateStr) {
        return false
      }

      // 문자열 날짜를 Date 객체로 변환
      let chatDate
      if (typeof chatDateStr === 'string') {
        // 'YYYY-MM-DD HH:mm:ss' 형식을 파싱
        chatDate = new Date(chatDateStr.replace(' ', 'T'))
      } else {
        chatDate = new Date(chatDateStr)
      }

      // 날짜가 유효한지 확인
      if (isNaN(chatDate.getTime())) {
        return false
      }

      // 날짜 범위 내에 있는지 확인 (날짜만 비교, 시간은 무시)
      const chatDateOnly = new Date(chatDate.getFullYear(), chatDate.getMonth(), chatDate.getDate())
      const startDateOnly = new Date(startDateTime.getFullYear(), startDateTime.getMonth(), startDateTime.getDate())
      const endDateOnly = new Date(endDateTime.getFullYear(), endDateTime.getMonth(), endDateTime.getDate())

      return chatDateOnly >= startDateOnly && chatDateOnly <= endDateOnly
    })
  }

  // 필터 메뉴 필터링 함수
  const filterByStatusFilter = (chatList, filterValues) => {
    // 필터가 없거나 전체 해제된 경우 빈 배열 반환
    if (!filterValues || filterValues.length === 0) {
      return []
    }

    // 전체 선택된 경우 모든 데이터 반환
    if (filterValues.length === filterMenuOptions.length) {
      return chatList
    }

    // 필터 id를 실제 상태 값으로 매핑
    const statusMap = {
      waiting: 'WAITING',
      assign: 'ASSIGN',
      active: 'ACTIVE',
      hold: 'HOLD',
      summary_waiting: 'SUMMARY_WAITING',
      completed: 'COMPLETED',
      take_over_room: 'TAKE_OVER_ROOM'
    }

    // 선택된 필터에 해당하는 상태 값들
    const selectedStatuses = filterValues
      .map(filterId => statusMap[filterId])
      .filter(status => status !== null && status !== undefined)

    // 선택된 상태에 해당하는 채팅만 필터링
    return chatList.filter(chat => selectedStatuses.includes(chat.status))
  }

  // 전체 탭의 필터링된 개수 계산 (날짜, 필터, 검색 적용)
  const allTabFilteredCount = useMemo(() => {
    let result = mockChatData.data

    // 날짜 범위 필터링
    if (startDateRange && endDateRange) {
      result = filterByDateRange(result, startDateRange, endDateRange)
    }

    // 필터 메뉴 필터링
    if (filterSelectValue) {
      result = filterByStatusFilter(result, filterSelectValue)
    }

    // 검색 필터링
    if (searchValue && searchValue.trim() !== '') {
      result = performSearch(result, searchFilterSelectValue, searchValue)
    }

    return result.length
  }, [searchValue, searchFilterSelectValue, startDateRange, endDateRange, filterSelectValue])

  // 탭별 필터링된 채팅 리스트
  const filteredChatList = useMemo(() => {
    let result = mockChatData.data

    // 상태 탭 필터링
    if (statusTabValue !== 'all') {
      // 전체 탭이 아닐 때는 WAITING 상태 제외
      result = result.filter(chat => chat.status === statusTabValue && chat.status !== 'WAITING')
    }
    // 전체 탭일 때는 모든 상태 포함 (WAITING 포함)

    // 날짜 범위 필터링 - 전체 탭일 때만 적용
    if (statusTabValue === 'all' && startDateRange && endDateRange) {
      result = filterByDateRange(result, startDateRange, endDateRange)
    }

    // 필터 메뉴 필터링 - 전체 탭일 때만 적용
    if (statusTabValue === 'all' && filterSelectValue) {
      result = filterByStatusFilter(result, filterSelectValue)
    }

    // 검색 필터링
    if (searchValue && searchValue.trim() !== '') {
      result = performSearch(result, searchFilterSelectValue, searchValue)
    }

    return result
  }, [statusTabValue, searchValue, searchFilterSelectValue, startDateRange, endDateRange, filterSelectValue])

  // 상태 탭 리스트 (전체 탭은 실제 필터링된 결과 개수 사용)
  const statusTabList = useMemo(() => {
    return statusTabListBase.map(tab => {
      if (tab.value === 'all') {
        // 전체 탭의 경우 전체 탭 필터링 결과 개수 사용
        return { ...tab, count: allTabFilteredCount }
      }
      return tab
    })
  }, [statusTabListBase, allTabFilteredCount])

  // 지점 선택 변경 핸들러
  const handleBranchSelectChange = data => {
    if (data && data.select) {
      setBranchSelectValue(Array.isArray(data.select) ? data.select : [])
    }
  }

  // 브랜드 정보가 로드되면 전체 선택으로 초기화
  useEffect(() => {
    if (brandInfosFromStore && Array.isArray(brandInfosFromStore) && brandInfosFromStore.length > 0) {
      const allBrandIds = brandInfosFromStore.map(brand => String(brand.id))
      setBranchSelectValue(allBrandIds)
    }
  }, [brandInfosFromStore])

  // 상태 탭 변경 핸들러
  const handleStatusTabChange = newValue => {
    setStatusTabValue(newValue)
  }

  // 검색 필터 선택 변경 핸들러
  const handleSearchFilterSelectChange = data => {
    if (data && data.select) {
      setSearchFilterSelectValue(data.select)
      // 검색 필터 변경 시 입력창과 검색어 초기화
      setSearchInputValue('')
      setSearchValue('')
    }
  }

  // 검색어 입력 변경 핸들러
  const handleSearchValueChange = event => {
    setSearchInputValue(event.target.value)
  }

  // 엔터 키 입력 핸들러
  const handleSearchKeyPress = event => {
    if (event.key === 'Enter') {
      // 엔터를 눌렀을 때 실제 검색어로 설정하여 검색 실행
      setSearchValue(searchInputValue)
    }
  }

  // 검색 버튼 클릭 핸들러 (리프레시 버튼)
  const handleRefreshButtonClick = () => {
    // 검색어 초기화
    setSearchInputValue('')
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

    // 시작 날짜와 종료 날짜가 모두 선택되었을 때 로그 출력 및 필터링 실행
    if (start && end) {
      console.log('선택된 시작 날짜:', formatDate(start))
      console.log('선택된 종료 날짜:', formatDate(end))
      console.log('검색 실행:', { startDate: start, endDate: end })
      // 필터링은 filteredChatList useMemo에서 자동으로 처리됨
    }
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
      console.log('필터 선택:', newValue)
      // 필터링은 filteredChatList useMemo에서 자동으로 처리됨
    }
  }

  return (
    <Card sx={{ width: '360px', height: '100%' }}>
      <Grid container>
        <Grid size={12}>
          <LeftMenuHeader
            brandInfosFromStore={brandInfosFromStore}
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
                          data: searchFilterSelectOptions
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
                        value={searchInputValue}
                        onChange={handleSearchValueChange}
                        onKeyPress={handleSearchKeyPress}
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
                    <Button
                      color='secondary'
                      variant='outlined'
                      size='small'
                      onClick={handleRefreshButtonClick}
                      sx={{ minWidth: '30px', width: '30px', height: '30px', p: 0, borderRadius: '6px' }}
                    >
                      <i
                        className='tabler-refresh'
                        style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }}
                      />
                    </Button>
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
                          <Button
                            color='secondary'
                            variant='outlined'
                            size='small'
                            onClick={() => {
                              // react-datepicker의 내부 input 요소를 클릭하여 날짜 선택기 열기
                              if (datePickerRef.current) {
                                const input = datePickerRef.current.input
                                if (input) {
                                  input.click()
                                }
                              }
                            }}
                            sx={{ minWidth: '30px', width: '30px', height: '30px', p: 0, borderRadius: '6px' }}
                          >
                            <i
                              className='tabler-calendar'
                              style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }}
                            />
                          </Button>
                          <Button
                            color='secondary'
                            variant='outlined'
                            size='small'
                            onClick={handleFilterMenuClick}
                            sx={{ minWidth: '30px', width: '30px', height: '30px', p: 0, borderRadius: '6px' }}
                          >
                            <i
                              className='tabler-filter'
                              style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }}
                            />
                          </Button>
                          <FilterMenuCustom
                            listData={{
                              id: 'filter',
                              data: filterMenuOptions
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
                      return <ChatCard key={chatListItem.id} data={chatListItem} />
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
