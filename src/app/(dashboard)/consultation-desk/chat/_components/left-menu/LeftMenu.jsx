'use client'

import { useState, useEffect, useMemo } from 'react'
import { useSelector } from 'react-redux'

import { Box } from '@mui/material'
import Grid from '@mui/material/Grid2'
import Card from '@mui/material/Card'
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import Typography from '@mui/material/Typography'
import InputAdornment from '@mui/material/InputAdornment'
import StatusTabBox from '@/app/(dashboard)/consultation-desk/chat/_components/left-menu/ui/StatusTabBox'
import { SelectTwc } from '@/components/forms/SelectTwc'
import CustomTextField from '@/@core/components/mui/TextField'
import Button from '@mui/material/Button'
import BrandSelectCustom from './ui/BrandSelectCustom'
import ChatCard from './ui/ChatCard'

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

  // 검색어 입력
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

  const brandInfosFromStore = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? null)

  // 지점 선택 옵션
  const branchSelectOptions = [
    { id: 'assigned', name: '할당' },
    { id: 'consulting', name: '상담중' },
    { id: 'pending', name: '보류' },
    { id: 'followup', name: '후처리' },
    { id: 'completed', name: '완료' },
    { id: 'transferred', name: '이관' }
  ]

  // 검색 필터 선택 옵션
  const searchFilterSelectOptions = [
    { id: 'userKey', name: '유저키' },
    { id: 'name', name: '이름' },
    { id: 'content', name: '상담 내용' },
    { id: 'counselor', name: '상담사' },
    { id: 'contact', name: '연락처' }
  ]

  // 상태별 카운트 계산
  const statusCounts = useMemo(() => {
    const counts = {
      all: mockChatData.data.length,
      ASSIGN: 0,
      ACTIVE: 0,
      WAITING: 0,
      SUMMARY_WAITING: 0,
      COMPLETED: 0,
      TAKE_OVER_ROOM: 0
    }

    mockChatData.data.forEach(chat => {
      const status = chat.status
      if (status && counts.hasOwnProperty(status)) {
        counts[status]++
      }
    })

    return counts
  }, [])

  // 상태 탭 리스트
  const statusTabList = [
    { value: 'all', label: '전체', count: statusCounts.all },
    { value: 'ASSIGN', label: '할당', count: statusCounts.ASSIGN },
    { value: 'ACTIVE', label: '상담중', count: statusCounts.ACTIVE, badge: statusCounts.ACTIVE > 0 },
    { value: 'WAITING', label: '보류', count: statusCounts.WAITING },
    { value: 'SUMMARY_WAITING', label: '후처리', count: statusCounts.SUMMARY_WAITING },
    { value: 'COMPLETED', label: '완료', count: statusCounts.COMPLETED },
    { value: 'TAKE_OVER_ROOM', label: '이관', count: statusCounts.TAKE_OVER_ROOM }
  ]

  // 탭별 필터링된 채팅 리스트
  const filteredChatList = useMemo(() => {
    if (statusTabValue === 'all') {
      return mockChatData.data
    }
    return mockChatData.data.filter(chat => chat.status === statusTabValue)
  }, [statusTabValue])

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
    }
  }

  // 검색어 입력 변경 핸들러
  const handleSearchValueChange = event => {
    setSearchValue(event.target.value)
  }

  // 검색 버튼 클릭 핸들러
  const handleSearchButtonClick = () => {
    console.log(searchValue)
  }

  // 날짜 범위 변경 핸들러
  const handleOnChangeRange = dates => {
    const [start, end] = dates
    setStartDateRange(start)
    setEndDateRange(end)
  }

  // 날짜 포맷팅 함수
  const formatDate = date => {
    if (!date) return ''
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  return (
    <Card sx={{ width: '360px', height: '100%' }}>
      <Grid container>
        <Grid size={12}>
          <Box
            borderBottom={1}
            borderColor='divider'
            sx={{
              width: '100%',
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
              p: '12px',
              py: '16px'
            }}
          >
            <Box sx={{ flexShrink: 0, width: '180px' }}>
              <BrandSelectCustom
                listData={{
                  id: 'select',
                  data: brandInfosFromStore
                }}
                value={branchSelectValue}
                useAll={true}
                callbackData={handleBranchSelectChange}
              />
            </Box>

            <Box
              sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: '4px' }}
            >
              <Button variant='contained' color='success' size='small' sx={{ width: '80px' }}>
                톡상담
              </Button>
              <Button
                color='secondary'
                variant='tonal'
                size='small'
                onClick={handleSearchButtonClick}
                sx={{ minWidth: '30px', width: '30px', height: '30px', p: 0, borderRadius: '6px' }}
              >
                <i className='tabler-clock' style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }} />
              </Button>
              <Button
                color='secondary'
                variant='tonal'
                size='small'
                onClick={handleSearchButtonClick}
                sx={{ minWidth: '30px', width: '30px', height: '30px', p: 0, borderRadius: '6px' }}
              >
                <i className='tabler-dots' style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }} />
              </Button>
            </Box>
          </Box>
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
                  overflow: 'visible'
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
                    <Button
                      color='secondary'
                      variant='outlined'
                      size='small'
                      onClick={handleSearchButtonClick}
                      sx={{ minWidth: '30px', width: '30px', height: '30px', p: 0, borderRadius: '6px' }}
                    >
                      <i
                        className='tabler-refresh'
                        style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }}
                      />
                    </Button>
                  </Box>
                  {/* 날짜 선택기 영역 */}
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
                          selectsRange
                          monthsShown={2}
                          endDate={endDateRange}
                          selected={startDateRange}
                          startDate={startDateRange}
                          shouldCloseOnSelect={false}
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
                        onClick={handleSearchButtonClick}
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
                        onClick={handleSearchButtonClick}
                        sx={{ minWidth: '30px', width: '30px', height: '30px', p: 0, borderRadius: '6px' }}
                      >
                        <i
                          className='tabler-filter'
                          style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }}
                        />
                      </Button>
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
                </Box>
              </Box>
              <TabPanel value='all'>
                <Box sx={{ display: 'flex', flexDirection: 'column', py: '10px', px: '12px' }}>
                  {filteredChatList.map(chat => {
                    const chatListItem = mapChatToListItem(chat)
                    return <ChatCard key={chatListItem.id} data={chatListItem} />
                  })}
                </Box>
              </TabPanel>
              <TabPanel value='ASSIGN'>
                <Box sx={{ display: 'flex', flexDirection: 'column', py: '10px', px: '12px' }}>
                  {filteredChatList.map(chat => {
                    const chatListItem = mapChatToListItem(chat)
                    return <ChatCard key={chatListItem.id} data={chatListItem} />
                  })}
                </Box>
              </TabPanel>
              <TabPanel value='ACTIVE'>
                <Box sx={{ display: 'flex', flexDirection: 'column', py: '10px', px: '12px' }}>
                  {filteredChatList.map(chat => {
                    const chatListItem = mapChatToListItem(chat)
                    return <ChatCard key={chatListItem.id} data={chatListItem} />
                  })}
                </Box>
              </TabPanel>
              <TabPanel value='WAITING'>
                <Box sx={{ display: 'flex', flexDirection: 'column', py: '10px', px: '12px' }}>
                  {filteredChatList.map(chat => {
                    const chatListItem = mapChatToListItem(chat)
                    return <ChatCard key={chatListItem.id} data={chatListItem} />
                  })}
                </Box>
              </TabPanel>
              <TabPanel value='SUMMARY_WAITING'>
                <Box sx={{ display: 'flex', flexDirection: 'column', py: '10px', px: '12px' }}>
                  {filteredChatList.map(chat => {
                    const chatListItem = mapChatToListItem(chat)
                    return <ChatCard key={chatListItem.id} data={chatListItem} />
                  })}
                </Box>
              </TabPanel>
              <TabPanel value='COMPLETED'>
                <Box sx={{ display: 'flex', flexDirection: 'column', py: '10px', px: '12px' }}>
                  {filteredChatList.map(chat => {
                    const chatListItem = mapChatToListItem(chat)
                    return <ChatCard key={chatListItem.id} data={chatListItem} />
                  })}
                </Box>
              </TabPanel>
              <TabPanel value='TAKE_OVER_ROOM'>
                <Box sx={{ display: 'flex', flexDirection: 'column', py: '10px', px: '12px' }}>
                  {filteredChatList.map(chat => {
                    const chatListItem = mapChatToListItem(chat)
                    return <ChatCard key={chatListItem.id} data={chatListItem} />
                  })}
                </Box>
              </TabPanel>
            </TabContext>
          </Box>
        </Grid>
      </Grid>
    </Card>
  )
}

export default LeftMenu
