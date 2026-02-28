'use client'

import { useState, useCallback, useMemo, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'

import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid2'
import Typography from '@mui/material/Typography'
import { BaseCard } from '@/@brand/components'
import CustomTable, { getStoredRowsPerPage } from '@/components/display/CustomTable/CustomTable'
import { SearchFilterBoxNew } from '@/components/forms/SearchFilterBox'
import toast from '@/utils/toast'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'
import ticketApi from '@/api/ticketApi'
import { createTableColumns } from '../_components/tableColumns'
import BulkApplyDialog from '../_components/BulkApplyDialog'
import { getInitialDateRange } from '../_components/utils'

const TabIcon = ({ icon, iconSrc, label, isSelected, onClick }) => {
  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '10px',
        cursor: onClick ? 'pointer' : 'default',
        ...(!isSelected && {
          '&:hover > *:first-child': {
            backgroundColor: 'customColors.outlineBorder'
          },
          '&:hover > *:last-child': {
            fontWeight: 600
          }
        })
      }}
    >
      <Box
        sx={{
          p: 2,
          width: 40,
          height: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isSelected ? 'primary.main' : 'action.focus',
          borderRadius: '6px',
          ...(isSelected && { boxShadow: '0px 2px 6px 0px rgba(0,0,0,0.15)' })
        }}
      >
        {iconSrc ? (
          <Box
            component='img'
            src={iconSrc}
            alt=''
            sx={{
              width: 24,
              height: 24,
              objectFit: 'contain',
              ...(isSelected && { filter: 'brightness(0) invert(1)' })
            }}
          />
        ) : (
          <i
            className={icon}
            style={{
              fontSize: '24px',
              color: isSelected ? 'var(--mui-palette-primary-contrastText)' : 'var(--mui-palette-secondary-main)'
            }}
          />
        )}
      </Box>
      <Typography variant='h6' color={isSelected ? 'primary.main' : 'text.primary'}>
        {label}
      </Typography>
    </Box>
  )
}

const TAB_VALUES = { SMS: 'sms', KAKAO: 'kakao' }

// detail 복귀 시 테이블 페이지 복원용 sessionStorage 키
const STORAGE_RETURNING_TO = 'ticketList_returningToList'
const STORAGE_PAGE_MY = 'ticketList_page_my'

export default function MyTicketsPage() {
  const router = useRouter()
  const rowsPerPage = getStoredRowsPerPage()

  const [tableData, setTableData] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [searchData, setSearchData] = useState({})
  const [searchKey, setSearchKey] = useState(0)
  const [restorePage, setRestorePage] = useState(null)
  const [selectedTab, setSelectedTab] = useState(TAB_VALUES.SMS)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [deleteSuccessOpen, setDeleteSuccessOpen] = useState(false)
  const [deletePendingIds, setDeletePendingIds] = useState([])
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [bulkApplyOpen, setBulkApplyOpen] = useState(false)
  const [bulkApplyTicketIds, setBulkApplyTicketIds] = useState([])
  const hasSearchedRef = useRef(false)
  const searchDataRef = useRef(searchData)
  searchDataRef.current = searchData

  const handleTabClick = useCallback(value => () => setSelectedTab(value), [])

  const initialPage = restorePage ?? 1

  // API agentIds = userInfo.info.agentId
  const userInfo = useSelector(state => state.userInfo?.info)

  // 테이블 컬럼 정의 (메모이제이션)
  const headCells = useMemo(() => createTableColumns(), [])

  // 초기 날짜 범위 (컴포넌트 최초 마운트 시 한 번만 계산)
  const initialDateRange = useMemo(() => {
    const dateRangeDefaultDays = '1m'
    return getInitialDateRange(dateRangeDefaultDays)
  }, [])

  // 검색 필터 리스트 정의 (탭에 따라 전체가 바뀜: SMS용 / 카카오톡 알림톡용)
  // 탭 전환 시 searchList 전체가 교체되므로, 탭별로 완전히 다른 필드 구성을 넣을 수 있음
  const searchList = useMemo(() => {
    const commonField = {
      required: false,
      disabled: false,
      expandable: false,
      breakpoints: { xs: 12, sm: 12 }
    }

    // SMS 탭용 검색 필터 (전체 목록)
    const searchListSms = [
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
        breakpoints: { xs: 12, sm: 6 },
        expandable: true
      },
      {
        ...commonField,
        id: 'consultationType',
        type: 'consultationType',
        label: '상담 유형',
        defaultMode: 'search',
        defaultValue: '',
        breakpoints: { xs: 12, sm: 6 },
        expandable: true
      }
    ]

    // 카카오톡 알림톡 탭용 (지점선택 없음, searchListSms와 동일한 방식으로 구성)
    const searchListKakao = [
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
        placeholder: 'ID, 제목, 메모, 알림톡 템플릿을 검색하세요.',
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
        breakpoints: { xs: 12, sm: 6 },
        expandable: true
      },
      {
        ...commonField,
        id: 'consultationType',
        type: 'consultationType',
        label: '상담 유형',
        defaultMode: 'search',
        defaultValue: '',
        breakpoints: { xs: 12, sm: 6 },
        expandable: true
      }
    ]

    return selectedTab === TAB_VALUES.KAKAO ? searchListKakao : searchListSms
  }, [initialDateRange, selectedTab])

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
    // SearchFilterBoxNew handleSearch와 동일: datePreset → startDate/endDate 문자열로 변환 후 dateRange 제거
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
    const agentId = userInfo?.agent?.id
    if (agentId == null || agentId === '') {
      setTableData([])
      toast.error('담당자(에이전트) 정보가 없어 나에게 할당된 티켓을 조회할 수 없습니다.')
      return
    }

    let pageToLoad = 1
    if (typeof window !== 'undefined' && sessionStorage.getItem(STORAGE_RETURNING_TO) === 'my') {
      sessionStorage.removeItem(STORAGE_RETURNING_TO)
      const stored = parseInt(sessionStorage.getItem(STORAGE_PAGE_MY) || '1', 10)
      pageToLoad = Number.isFinite(stored) && stored >= 1 ? stored : 1
      setRestorePage(pageToLoad)
    } else {
      setRestorePage(null)
    }

    if (typeof window !== 'undefined') {
      sessionStorage.setItem(STORAGE_PAGE_MY, String(pageToLoad))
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

  /** 티켓 목록 API 호출 (page, size는 CustomTable에서 받아온 값 사용) */
  const fetchTickets = useCallback(
    (pageNum, size, filters) => {
      const agentId = userInfo?.agent?.id
      if (agentId == null || agentId === '') {
        setTableData([])
        setTotalCount(0)
        return
      }

      const sendData = {
        ...(filters || {}),
        agentIds: agentId,
        page: pageNum,
        size,
        order: 'MODIFY_DATE',
        sort: 'DESC'
      }

      ticketApi
        .getTickets({ sendData })
        .then(res => {
          // axios 응답: res.data = 서버 본문 { paging, data }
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
    },
    [userInfo?.agent?.id]
  )

  /**
   * 검색 실행 핸들러 (SearchFilterBoxNew 검색 버튼 클릭 시 호출)
   * - page는 1로, size는 CustomTable에서 사용 중인 rowsPerPage 사용.
   */
  const handleSearch = useCallback(
    filters => {
      setSearchData(filters || {})
      hasSearchedRef.current = true
      setSearchKey(k => k + 1)

      const agentId = userInfo?.agent?.id
      if (agentId == null || agentId === '') {
        setTableData([])
        toast.error('담당자(에이전트) 정보가 없어 나에게 할당된 티켓을 조회할 수 없습니다.')
        return
      }

      const size = getStoredRowsPerPage()
      fetchTickets(1, size, filters || {})
    },
    [userInfo?.agent?.id, fetchTickets]
  )

  /** CustomTable에서 페이지/행 수 변경 시 API 재호출 + 현재 페이지 저장 (detail 복귀 시 복원용) */
  const handlePageStateChange = useCallback(
    (newPage, newRowsPerPage) => {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(STORAGE_PAGE_MY, String(newPage))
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

  // 테이블 행 클릭 핸들러 → 티켓 상세 페이지로 이동 (fromList=my 이면 상세에서 뒤로가기 시 이 목록·페이지 복원)
  const handleRowClick = useCallback(
    row => {
      const dispId = row?.dispId
      if (dispId != null) {
        const dispIdParam = String(dispId).replace(/#/g, '')
        router.push(`/consultation-desk/tickets/detail?id=${encodeURIComponent(dispIdParam)}&fromList=my`)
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
          setDeletePendingIds(data.selected)
          setDeleteConfirmOpen(true)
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

  /** 삭제 확인 다이얼로그 콜백 (취소: 닫기, 확인: 완료 다이얼로그 표시) */
  const handleDeleteConfirmCallback = useCallback(buttonName => {
    if (buttonName === 'cancel') {
      setDeleteConfirmOpen(false)
      return
    }
    if (buttonName === 'ok') {
      setDeleteConfirmOpen(false)
      setDeleteSuccessOpen(true)
    }
  }, [])

  /** 삭제 완료 다이얼로그 콜백 → 목록 새로고침 */
  const handleDeleteSuccessCallback = useCallback(() => {
    setDeleteSuccessOpen(false)
    setDeletePendingIds([])
    setSearchKey(k => k + 1)
    fetchTickets(1, getStoredRowsPerPage(), searchDataRef.current)
  }, [fetchTickets])

  const tabContent = (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'start',
        alignItems: 'center',
        py: '15px',
        px: '30px',
        gap: '30px',
        borderBottom: '1px solid var(--mui-palette-divider)'
      }}
    >
      <TabIcon
        icon='tabler-mail'
        label='SMS'
        value={TAB_VALUES.SMS}
        isSelected={selectedTab === TAB_VALUES.SMS}
        onClick={handleTabClick(TAB_VALUES.SMS)}
      />
      <TabIcon
        iconSrc='/images/icon/kakao_tonal_icon.svg'
        label='카카오톡 알림톡'
        value={TAB_VALUES.KAKAO}
        isSelected={selectedTab === TAB_VALUES.KAKAO}
        onClick={handleTabClick(TAB_VALUES.KAKAO)}
      />
    </Box>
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
          tabContent={tabContent}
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
                highlightSelectedRow={false}
                initialPage={initialPage}
                initialRowsPerPage={rowsPerPage}
              />
            </Grid>
          </Grid>
        </BaseCard>
      </Grid>

      {/* 삭제 확인 */}
      <AlertTwc
        message='해당 티켓을 삭제하시겠습니까?'
        isOpen={deleteConfirmOpen}
        useCancel
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleDeleteConfirmCallback}
        confirmDisabled={deleteLoading}
      />

      {/* 삭제 완료 */}
      <AlertTwc
        message='삭제되었습니다.'
        isOpen={deleteSuccessOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleDeleteSuccessCallback}
      />

      {/* 티켓 일괄 적용 (UI 전용) */}
      <BulkApplyDialog
        open={bulkApplyOpen}
        onClose={() => setBulkApplyOpen(false)}
        ticketIds={bulkApplyTicketIds}
      />
    </Grid>
  )
}
