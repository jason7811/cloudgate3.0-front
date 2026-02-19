'use client'

import { useState, useCallback, useMemo } from 'react'
import { useSelector } from 'react-redux'

import Grid from '@mui/material/Grid2'
import { BaseCard } from '@/@brand/components'
import CustomTable from '@/components/display/CustomTable/CustomTable'
import { mockTicketData } from '../_components/mockData'
import { SearchFilterBoxNew } from '@/components/forms/SearchFilterBox'
import { createTableColumns } from '../_components/tableColumns'
import { getInitialDateRange } from '../_components/utils'

export default function MyTicketsPage() {
  const [tableData, setTableData] = useState(mockTicketData)
  const [searchData, setSearchData] = useState({})

  // Redux workplace 정보 (테이블/기타 로직에서 필요 시 사용)
  const authority = useSelector(state => state.workplaceSlice?.authority)
  const userDetails = useSelector(state => state.workplaceSlice?.userDetails)

  // 테이블 컬럼 정의 (메모이제이션)
  const headCells = useMemo(() => createTableColumns(), [])

  // 초기 날짜 범위 (컴포넌트 최초 마운트 시 한 번만 계산)
  const initialDateRange = useMemo(() => {
    const dateRangeDefaultDays = '1m'
    return getInitialDateRange(dateRangeDefaultDays)
  }, [])

  // 검색 필터 리스트 정의
  // commonField 사용법: 먼저 ...commonField 로 펼친 뒤, 해당 항목만 다른 값이면 뒤에 덮어쓰기
  // select 옵션: data(배열) 또는 dataSource('brandInfos') — dataSource 시 SearchFilterBoxNew에서 Redux 참조
  const searchList = useMemo(() => {
    const commonField = {
      required: false,
      disabled: false,
      expandable: false,
      breakpoints: { xs: 12, sm: 12 }
    }

    return [
      {
        ...commonField,
        id: 'brandIds',
        type: 'select',
        label: '지점명',
        placeholder: '지점 선택',
        dataSource: 'brandInfos',
        useAll: true,
        defaultValue: 'all',
        breakpoints: { xs: 12, sm: 6 }
      },
      {
        ...commonField,
        id: 'dateRange',
        type: 'datePreset',
        label: '검색 기간',
        presets: [
          { label: '오늘', days: 0 },
          { label: '3일', days: 3 },
          { label: '7일', days: 7 },
          { label: '1개월', days: '1m' }
        ],
        defaultDays: '1m',
        defaultValue: initialDateRange,
        breakpoints: { xs: 12, sm: 6 }
      },
      {
        ...commonField,
        id: 'customerKeyword',
        type: 'textField',
        label: '고급 검색',
        placeholder: '이름, 전화번호, 이메일을 검색하세요.',
        showSearchIcon: true,
        defaultValue: '',
        breakpoints: { xs: 12, sm: 6 }
      },
      {
        ...commonField,
        id: 'ticketKeyword',
        type: 'textField',
        label: '티켓 검색',
        placeholder: 'ID, 제목, 메모를 검색하세요.',
        showSearchIcon: true,
        defaultValue: '',
        breakpoints: { xs: 12, sm: 6 }
      },
      {
        ...commonField,
        id: 'ticketIncomingChannels',
        type: 'checkbox',
        label: '인입채널',
        useAll: true,
        data: [
          { id: 'TALK', name: '톡' },
          { id: 'CHAT_BOT', name: '챗봇' },
          { id: 'MEMO', name: '메모' },
          { id: 'MESSAGE', name: '메시지' }
        ],
        defaultValue: 'TALK,CHAT_BOT,MEMO,MESSAGE',
        breakpoints: { xs: 12, sm: 6, md: 4 },
        expandable: true
      },
      {
        ...commonField,
        id: 'ticketStatuses',
        type: 'checkbox',
        label: '티켓상태',
        data: [
          { id: 'ACTIVE', name: '활성' },
          { id: 'INACTIVE', name: '비활성' },
          { id: 'RESOLVED', name: '해결' },
          { id: 'PENDING', name: '보류' }
        ],
        defaultValue: 'ACTIVE,INACTIVE,RESOLVED,PENDING',
        breakpoints: { xs: 12, sm: 6, md: 4 },
        expandable: true
      },
      {
        ...commonField,
        id: 'ticketPriorities',
        type: 'checkbox',
        label: '우선순위',
        data: [
          { id: 'EMERGENCY', name: '긴급' },
          { id: 'HIGH', name: '높음' },
          { id: 'NORMAL', name: '보통' },
          { id: 'LOW', name: '낮음' }
        ],
        defaultValue: 'EMERGENCY,HIGH,NORMAL,LOW',
        breakpoints: { xs: 12, sm: 6, md: 4 },
        expandable: true
      },
      {
        ...commonField,
        id: 'ticketTagIds',
        type: 'tagSearch',
        label: '태그 검색',
        placeholder: '태그를 입력하세요',
        debounceMs: 500,
        defaultValue: '',
        breakpoints: { xs: 12, sm: 6, md: 4 },
        expandable: true
      },
      {
        ...commonField,
        id: 'consultationType',
        type: 'consultationType',
        label: '상담 유형',
        defaultMode: 'search', // 'cascade': 3단 선택 먼저, 'search': 전체 검색 입력 먼저
        defaultValue: '',
        breakpoints: { xs: 12, sm: 6, md: 4 },
        expandable: true
      },
      {
        ...commonField,
        id: 'agentIds',
        type: 'agentSearch',
        label: '담당자',
        statusId: 'agentStatus',
        placeholder: '담당자를 선택 또는 검색하세요.',
        defaultValue: '',
        breakpoints: { xs: 12, sm: 6, md: 4 },
        expandable: true
      }
    ]
  }, [initialDateRange])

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

  // 검색 버튼 클릭 시에만 호출 — 전달받은 필터 값을 부모 state에 저장
  const handleSearch = useCallback(filters => {
    setSearchData(filters || {})

    // TODO: 실제 검색 API 호출
    console.log('검색 실행:', filters)
  }, [])

  // 검색 초기화 핸들러
  const handleReset = useCallback(() => {
    setSearchData({})
  }, [])

  // 태그 검색 실시간 콜백 (searchList의 tagSearch에서 사용)
  const handleRealtimeChange = useCallback((id, value) => {
    if (id === 'tagSearch') {
      // TODO: 실시간 태그 검색 API 또는 리스트 필터링
      console.log('태그 검색(실시간):', value)
    }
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
        <SearchFilterBoxNew
          searchList={searchList}
          onSearch={handleSearch}
          initialSearchData={{}}
          onReset={handleReset}
          onRealtimeChange={handleRealtimeChange}
          fullWidth={true}
        />
      </Grid>

      <Grid size={12}>
        <BaseCard fullWidth={true}>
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
