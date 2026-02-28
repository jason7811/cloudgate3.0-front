'use client'

import { useState, useCallback, useMemo, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'

import Grid from '@mui/material/Grid2'
import { BaseCard } from '@/@brand/components'
import CustomTable, { getStoredRowsPerPage } from '@/components/display/CustomTable/CustomTable'
import { SearchFilterBoxNew } from '@/components/forms/SearchFilterBox'
import ticketApi from '@/api/ticketApi'
import { createTableColumns } from '../_components/tableColumns'
import BulkApplyDialog from '../_components/BulkApplyDialog'
import { getInitialDateRange } from '../_components/utils'

// detail 복귀 시 테이블 페이지 복원용 sessionStorage 키
const STORAGE_RETURNING_TO = 'ticketList_returningToList'
const STORAGE_PAGE_ALL = 'ticketList_page_all'

export default function AllTicketsPage() {
  const router = useRouter()
  const rowsPerPage = getStoredRowsPerPage()

  const [tableData, setTableData] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [searchData, setSearchData] = useState({})
  const [searchKey, setSearchKey] = useState(0)
  const [restorePage, setRestorePage] = useState(null)
  const [bulkApplyOpen, setBulkApplyOpen] = useState(false)
  const [bulkApplyTicketIds, setBulkApplyTicketIds] = useState([])
  const hasSearchedRef = useRef(false)
  const searchDataRef = useRef(searchData)
  searchDataRef.current = searchData

  const initialPage = restorePage ?? 1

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

  // searchList의 defaultValue만으로 구성한 초기 검색 payload (SearchFilterBoxNew getInitData + datePreset 변환과 동일)
  const initialSearchPayload = useMemo(() => {
    const payload = {}
    searchList.forEach(item => {
      if (!item?.id) return
      let v = item.defaultValue
      if (v === undefined) {
        v = item.type === 'datePreset' ? { startDate: null, endDate: null } : ''
      }
      payload[item.id] = v
    })
    searchList.forEach(item => {
      if (item.type === 'datePreset' && payload[item.id] && typeof payload[item.id] === 'object') {
        const range = payload[item.id]
        payload.startDate = range?.startDate != null ? format(range.startDate, 'yyyy-MM-dd') : null
        payload.endDate = range?.endDate != null ? format(range.endDate, 'yyyy-MM-dd') : null
        delete payload[item.id]
      }
    })
    return payload
  }, [searchList])

  // 마운트 시 1회: B(detail)에서 복귀 시에만 sessionStorage 플래그가 있음 → 저장된 페이지로, 없으면 1페이지
  useEffect(() => {
    let pageToLoad = 1
    if (typeof window !== 'undefined' && sessionStorage.getItem(STORAGE_RETURNING_TO) === 'all') {
      sessionStorage.removeItem(STORAGE_RETURNING_TO)
      const stored = parseInt(sessionStorage.getItem(STORAGE_PAGE_ALL) || '1', 10)
      pageToLoad = Number.isFinite(stored) && stored >= 1 ? stored : 1
      setRestorePage(pageToLoad)
    } else {
      setRestorePage(null)
    }

    if (typeof window !== 'undefined') {
      sessionStorage.setItem(STORAGE_PAGE_ALL, String(pageToLoad))
    }
    hasSearchedRef.current = true
    setSearchData(initialSearchPayload)
    setSearchKey(k => k + 1)
    fetchTickets(pageToLoad, rowsPerPage, initialSearchPayload)

    return () => {
      if (typeof window !== 'undefined') sessionStorage.removeItem(STORAGE_RETURNING_TO)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- 마운트 시 1회만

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

  /** 티켓 목록 API 호출 (agentIds는 검색 필터에서만 사용, Redux 미참조) */
  const fetchTickets = useCallback((pageNum, size, filters) => {
    const sendData = {
      ...(filters || {}),
      page: pageNum,
      size,
      order: 'MODIFY_DATE',
      sort: 'DESC'
    }

    ticketApi
      .getTickets({ sendData })
      .then(res => {
        const body = res?.data ?? {}
        const list = body?.data ?? []
        const total = body?.paging?.totalElements ?? 0
        setTableData(Array.isArray(list) ? list : [])
        setTotalCount(Number(total) || 0)
      })
      .catch(() => {
        setTableData([])
        setTotalCount(0)
      })
  }, [])

  /** 검색 실행 핸들러 (페이지 1로 초기화) */
  const handleSearch = useCallback(
    filters => {
      setSearchData(filters || {})
      hasSearchedRef.current = true
      setSearchKey(k => k + 1)
      const size = getStoredRowsPerPage()
      fetchTickets(1, size, filters || {})
    },
    [fetchTickets]
  )

  /** CustomTable에서 페이지/행 수 변경 시 API 재호출 + 현재 페이지 저장 (detail 복귀 시 복원용) */
  const handlePageStateChange = useCallback(
    (newPage, newRowsPerPage) => {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(STORAGE_PAGE_ALL, String(newPage))
      }
      if (hasSearchedRef.current) {
        fetchTickets(newPage, newRowsPerPage, searchDataRef.current)
      }
    },
    [fetchTickets]
  )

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

  // 테이블 행 클릭 핸들러 → 티켓 상세 페이지로 이동 (fromList=all 이면 상세에서 뒤로가기 시 이 목록·페이지 복원)
  const handleRowClick = useCallback(
    row => {
      const dispId = row?.dispId
      if (dispId != null) {
        const dispIdParam = String(dispId).replace(/#/g, '')
        router.push(
          `/consultation-desk/tickets/detail?id=${encodeURIComponent(dispIdParam)}&fromList=all`
        )
      }
    },
    [router]
  )

  // table 콜백 이벤트 핸들러 (addRow: CounselType과 동일하게 등록 페이지로 이동)
  const handleButtonEvent = useCallback(
    (event, data) => {
      if (data.id === 'addRow') {
        router.push('/consultation-desk/tickets/register')
      } else if (data.id === 'deleteRow') {
        if (data.selected.length > 0) {
          // TODO: 삭제 처리
        }
      } else if (data.id === 'applyAll') {
        if (data.selected?.length > 0) {
          const rows = tableData.filter(r => data.selected.includes(r.id))
          const labels = rows.map(r =>
            r.dispId ? `#${String(r.dispId).replace(/^#/, '')}` : `#${r.id}`
          )
          setBulkApplyTicketIds(labels)
          setBulkApplyOpen(true)
        }
      } else if (data.id === 'mergeTickets') {
        // TODO: 병합
      }
    },
    [router, tableData]
  )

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
                key={`${searchKey}-${initialPage}`}
                title='티켓 목록'
                data={tableData}
                headCells={headCells}
                buttonList={buttonList}
                onRowClick={handleRowClick}
                onButtonEvent={handleButtonEvent}
                emptyMessage='등록된 티켓이 없습니다.'
                onPageStateChange={handlePageStateChange}
                totalCount={totalCount}
                initialPage={initialPage}
                initialRowsPerPage={rowsPerPage}
              />
            </Grid>
          </Grid>
        </BaseCard>
      </Grid>

      {/* 티켓 일괄 적용 (UI 전용) */}
      <BulkApplyDialog
        open={bulkApplyOpen}
        onClose={() => setBulkApplyOpen(false)}
        ticketIds={bulkApplyTicketIds}
      />
    </Grid>
  )
}
