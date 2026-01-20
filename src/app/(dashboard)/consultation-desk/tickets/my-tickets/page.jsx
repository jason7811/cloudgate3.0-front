'use client'

import { useState, useCallback, useEffect, useMemo } from 'react'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

import { BaseCard } from '@/@brand/components'
import CustomTextField from '@/@core/components/mui/TextField'
import CustomAutocomplete from '@/@core/components/mui/Autocomplete'
import { SelectTwc } from '@/components/forms/SelectTwc'
import CustomTable from '@/components/display/CustomTable/CustomTable'
import { mockTicketData } from '../_components/mockData'
import { SearchFilterBox } from '@/components/forms/SearchFilterBox'
import { createTableColumns } from '../_components/tableColumns'
import {
  branchList,
  channelList,
  ticketStatusList,
  priorityList,
  tagList,
  consultationTypeList,
  assigneeList,
  assigneeTypeList
} from '../_components/const'
import { getInitialDateRange } from '../_components/utils'

export default function MyTicketsPage() {
  const [selectedIds, setSelectedIds] = useState([])
  const [tableData, setTableData] = useState(mockTicketData)
  const [searchData, setSearchData] = useState({})

  // 테이블 컬럼 정의 (메모이제이션)
  const headCells = useMemo(() => createTableColumns(), [])

  // 검색 필터 리스트 정의
  const searchList = useMemo(() => {
    const { startDate, endDate } = getInitialDateRange()

    return [
      {
        id: 'branchName',
        type: 'autocomplete',
        data: branchList,
        label: '지점명',
        placeholder: '전체 지점',
        allOption: { id: 'all', name: '전체 지점' },
        breakpoints: { size: 6 },
        defaultValue: 'all'
      },
      {
        id: 'dateRange',
        type: 'datePreset',
        label: '검색 기간',
        breakpoints: { size: 6 },
        defaultValue: { startDate, endDate, selectedPreset: '' },
        defaultPreset: true
      },
      {
        id: 'customerSearch',
        type: 'textField',
        label: '고객 검색',
        placeholder: '이름, 전화번호, 이메일을 검색하세요.',
        data: '이름, 전화번호, 이메일을 검색하세요.',
        showSearchIcon: true,
        breakpoints: { size: 6 }
      },
      {
        id: 'ticketSearch',
        type: 'textField',
        label: '티켓 검색',
        placeholder: 'ID, 제목, 메모를 검색하세요.',
        data: 'ID, 제목, 메모를 검색하세요.',
        showSearchIcon: true,
        breakpoints: { size: 6 }
      },
      // 확장 필터 (더보기)
      {
        id: 'channels',
        type: 'checkbox',
        data: channelList,
        label: '인입 채널',
        isRow: true,
        expandable: true,
        breakpoints: { size: 6 }
      },
      {
        id: 'ticketStatus',
        type: 'checkbox',
        data: ticketStatusList,
        label: '티켓 상태',
        isRow: true,
        expandable: true,
        breakpoints: { size: 6 }
      },
      {
        id: 'priority',
        type: 'checkbox',
        data: priorityList,
        label: '우선순위',
        isRow: true,
        expandable: true,
        breakpoints: { size: 6 }
      },
      {
        id: 'tag',
        type: 'select',
        data: tagList,
        label: '태그 검색',
        placeholder: '태그를 검색하세요.',
        useAll: true,
        expandable: true,
        breakpoints: { size: 6 }
      },
      {
        id: 'consultationType',
        type: 'custom',
        expandable: true,
        breakpoints: { size: 6 },
        render: (value, allSearchData, updateSearchData) => {
          return (
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
              <Box sx={{ flex: 1 }}>
                <CustomAutocomplete
                  options={consultationTypeList}
                  getOptionLabel={option => option.name || ''}
                  value={value ? consultationTypeList.find(item => item.id === value) || null : null}
                  onChange={(event, newValue) => {
                    updateSearchData({
                      consultationType: newValue ? newValue.id : ''
                    })
                  }}
                  renderInput={params => (
                    <CustomTextField {...params} label='상담유형' placeholder='상담 유형 전체 검색하세요.' />
                  )}
                  filterOptions={(options, { inputValue }) => {
                    if (!inputValue) return options
                    const searchLower = inputValue.toLowerCase()
                    return options.filter(option => option.name?.toLowerCase().includes(searchLower))
                  }}
                  isOptionEqualToValue={(option, value) => option.id === value?.id}
                  disableClearable
                />
              </Box>
              <Button
                color='secondary'
                variant='outlined'
                size='small'
                sx={{ minWidth: '40px', width: '38px', height: '38px', p: 0, borderRadius: '6px' }}
              >
                <i
                  className='tabler-arrows-left-right'
                  style={{ fontSize: '16px', color: 'var(--mui-palette-secondary-main)' }}
                />
              </Button>
            </Box>
          )
        }
      },
      {
        id: 'assigneeGroup',
        type: 'custom',
        expandable: true,
        breakpoints: { size: 6 },
        render: (value, allSearchData, updateSearchData) => {
          return (
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Box sx={{ width: '140px' }}>
                <SelectTwc
                  listData={{
                    id: 'consultationType2',
                    label: '상담사',
                    data: assigneeTypeList
                  }}
                  value={allSearchData.consultationType2 || 'all'}
                  useAll={true}
                  callbackData={data => {
                    updateSearchData(data)
                  }}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <CustomAutocomplete
                  options={assigneeList}
                  getOptionLabel={option => option.name || ''}
                  value={
                    allSearchData.consultationType3
                      ? assigneeList.find(item => item.id === allSearchData.consultationType3) || null
                      : null
                  }
                  onChange={(event, newValue) => {
                    updateSearchData({
                      consultationType3: newValue ? newValue.id : ''
                    })
                  }}
                  renderInput={params => (
                    <CustomTextField {...params} label='담당자' placeholder='상담사를 선택 또는 검색하세요.' />
                  )}
                  filterOptions={(options, { inputValue }) => {
                    if (!inputValue) return options
                    const searchLower = inputValue.toLowerCase()
                    return options.filter(option => option.name?.toLowerCase().includes(searchLower))
                  }}
                  isOptionEqualToValue={(option, value) => option.id === value?.id}
                  disableClearable
                />
              </Box>
            </Box>
          )
        }
      }
    ]
  }, [])

  // table button list 정의
  const buttonList = useMemo(() => {
    return [
      { id: 'deleteRow' },
      { id: 'addRow' },
      { id: 'applyAll', name: '일괄적용', useSelNum: true },
      { id: 'mergeTickets', name: '병합', useSelNum: true }
      // { id: 'mergeTickets2', icon: 'tabler-plus', name: '아이콘' }
    ]
  }, [])

  // 검색 실행 핸들러
  const handleSearch = useCallback(filters => {
    // searchData를 평탄화하여 저장
    const flattenedData = {
      branchName: filters.branchName || 'all',
      startDate: filters.dateRange?.startDate || null,
      endDate: filters.dateRange?.endDate || null,
      selectedPreset: filters.dateRange?.selectedPreset || '',
      customerSearch: filters.customerSearch || '',
      ticketSearch: filters.ticketSearch || '',
      channels: filters.channels || '',
      ticketStatus: filters.ticketStatus || '',
      priority: filters.priority || '',
      tag: filters.tag || '',
      consultationType: filters.consultationType || '',
      consultationType2: filters.consultationType2 || '',
      consultationType3: filters.consultationType3 || ''
    }

    setSearchData(flattenedData)
    // TODO: 실제 검색 API 호출
    console.log('검색 실행:', flattenedData)
  }, [])

  // search 콜백 이벤트 핸들러
  const handleSearchEvent = useCallback(({ callbackType, data }) => {
    console.log('검색 콜백 이벤트:', callbackType, data)
    // 필요시 추가 로직 처리
    if (callbackType === 'searchValue') {
      // 특정 필터 변경 시 추가 처리 가능
    }
  }, [])

  // 검색 초기화 핸들러
  const handleReset = useCallback(() => {
    setSearchData({})
  }, [])

  // 테이블 행 클릭 핸들러
  const handleRowClick = useCallback(row => {
    console.log('행 클릭:', row)
    // TODO: 티켓 상세 페이지로 이동 또는 모달 열기
  }, [])

  // table 콜백 이벤트 핸들러
  const handleButtonEvent = useCallback((event, data) => {
    console.log('버튼 콜백 이벤트:', data)
    if (data.id === 'deleteRow') {
      if (data.selected.length > 0) {
      } else {
      }
    } else if (data.id === 'addRow') {
    } else if (data.id === 'applyAll') {
    } else if (data.id === 'mergeTickets') {
    }
  }, [])
  
    // 선택 변경 핸들러
  // const handleSelectedChange = useCallback(selected => {
  //   setSelectedIds(selected)
  // }, [])

  // 추가 버튼 클릭 핸들러
  // const handleAddClick = useCallback(() => {
  //   console.log('추가 버튼 클릭')
  //   // TODO: 티켓 추가 기능
  // }, [])

  // 삭제 버튼 클릭 핸들러
  // const handleDeleteClick = useCallback(() => {
  //   if (selectedIds.length > 0) {
  //     console.log('삭제할 ID:', selectedIds)
  //     // TODO: 삭제 확인 모달 및 삭제 API 호출
  //   }
  // }, [selectedIds])
  
  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <SearchFilterBox
          searchList={searchList}
          onSearch={handleSearch}
          initialSearchData={{}}
          onSearchEvent={handleSearchEvent}
          onReset={handleReset}
          width='100%'
        />
      </Grid>

      <Grid size={12}>
        <BaseCard width='100%'>
          <Grid container spacing={4}>
            <Grid size={12}>
              <CustomTable
                title='티켓 목록'
                data={tableData}
                headCells={headCells}
                buttonList={buttonList}
                onRowClick={handleRowClick}
                onButtonEvent={handleButtonEvent}
                // onSelectedChange={handleSelectedChange}
                // onAddClick={handleAddClick}
                // onDeleteClick={handleDeleteClick}
                emptyMessage='등록된 티켓이 없습니다.'
              />
            </Grid>
          </Grid>
        </BaseCard>
      </Grid>
    </Grid>
  )
}
