'use client'

import { useState, useMemo, useCallback } from 'react'

import { useSearchParams, useRouter } from 'next/navigation'

import Grid from '@mui/material/Grid2'

import { SearchFilterBox } from '@/components/forms/SearchFilterBox'
import { CustomTable } from '@/components/display/CustomTable'
import { BaseCard } from '@/@brand/components'

import { mockCounselCategoryResponse } from '@/app/(dashboard)/brand/counsel/_components/shared/mockData'
import { parseDateTime } from '@/utils/date/parseDateTime'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'

function CounselType() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const router = useRouter()

  // * api response 데이터를 테이블 형식으로 변환
  const initialTableData = useMemo(() => {
    const list = mockCounselCategoryResponse?.[brandId] ?? []

    // counselId를 키로 하는 맵 생성
    const counselMap = new Map()
    list.forEach(item => {
      counselMap.set(item.counselId, item)
    })

    // 모든 경로를 생성하는 재귀 함수
    const generatePaths = (counselId, path = []) => {
      const item = counselMap.get(counselId)
      if (!item) return []

      const currentPath = [...path, item]
      const result = [currentPath]

      // 자식이 있으면 재귀적으로 탐색
      if (item.childCounselIds && item.childCounselIds.length > 0) {
        item.childCounselIds.forEach(childId => {
          const childPaths = generatePaths(childId, currentPath)
          result.push(...childPaths)
        })
      }

      return result
    }

    // 루트 노드(parentCounselId가 null인 노드) 찾기
    const rootNodes = list.filter(item => item.parentCounselId === null)

    // 모든 경로 생성
    const allPaths = []
    rootNodes.forEach(root => {
      const paths = generatePaths(root.counselId)
      allPaths.push(...paths)
    })

    // 경로를 테이블 행으로 변환
    return allPaths.map((path, idx) => {
      const lastItem = path[path.length - 1]
      const counselTitlePath = path.map(item => item.counselTitle).join(' > ')
      const counselIdPath = path.map(item => item.counselId)

      // * 최종 변환 형태
      return {
        id: `${counselIdPath.join('-')}`, // 고유 ID 생성
        num: idx + 1,
        counselTitle: counselTitlePath, // 경로 형태로 표시
        regDate: lastItem.regDate, // 마지막 항목의 등록일
        createName: lastItem.createName, // 마지막 항목의 등록자
        available: lastItem.available,
        description: lastItem.description,
        counselType: lastItem.counselType,
        counselId: lastItem.counselId, // 마지막 항목의 counselId (수정 시 사용)
        path: counselIdPath, // 전체 경로 ID 배열
        pathItems: path // 전체 경로 객체 배열
      }
    })
  }, [brandId])

  const [filteredData, setFilteredData] = useState(initialTableData)
  const [hasSearched, setHasSearched] = useState(false)
  const [selectedRow, setSelectedRow] = useState(null)
  const [dialogMode, setDialogMode] = useState('edit')
  const [selectedIds, setSelectedIds] = useState([])
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false)

  // 검색 필터 리스트 정의
  const searchList = useMemo(
    () => [
      {
        id: 'dateRange',
        type: 'datePreset',
        label: '검색 기간',
        breakpoints: { size: 9.5 },
        defaultPreset: true,
        useAll: true
      },
      {
        id: 'available',
        type: 'radio',
        label: '사용 여부',
        data: [
          { id: 'Y', name: '사용' },
          { id: 'N', name: '사용 안 함' }
        ],
        breakpoints: { size: 2.5 },
        defaultValue: 'Y',
        isRow: true
      },
      {
        id: 'counselType',
        type: 'autocomplete',
        label: '상담 채널',
        breakpoints: { size: 12 },
        placeholder: '상담 유형을 검색하거나 선택하세요.',
        data: [
          { id: 'TALK_MAIL', name: '채팅/메일' },
          { id: 'TALK_CALL', name: '전화' },
          { id: 'TALK_FACEBOOK', name: '페이스북' },
          { id: 'TALK_KAKAO', name: '카카오' },
          { id: 'TALK_LINE', name: '라인' },
          { id: 'TALK_NAVER', name: '네이버' },
          { id: 'TALK_OTHER', name: '기타' }
        ]
      }
    ],
    []
  )

  const handleSearch = useCallback(
    filters => {
      const keyword = (filters.keyword || '').trim().toLowerCase()
      const counselType = filters.counselType
      const available = filters.available
      const startDate = filters.dateRange?.startDate
      const endDate = filters.dateRange?.endDate

      const filtered = initialTableData.filter(item => {
        if (counselType && counselType !== 'all' && item.counselType !== counselType) return false

        if (available === 'Y' && item.available !== true) return false
        if (available === 'N' && item.available !== false) return false

        // 기간 필터링
        if (startDate && endDate && item.regDate) {
          const reg = parseDateTime(item.regDate)

          if (reg) {
            const start = new Date(startDate)

            start.setHours(0, 0, 0, 0)
            const end = new Date(endDate)

            end.setHours(23, 59, 59, 999)

            if (reg < start || reg > end) return false
          }
        }

        if (keyword && !item.counselTitle?.toLowerCase().includes(keyword)) return false

        return true
      })

      setFilteredData(filtered)
      setHasSearched(
        Boolean(
          keyword ||
            (counselType && counselType !== 'all') ||
            (available && available !== 'all') ||
            (startDate && endDate)
        )
      )
    },
    [initialTableData]
  )

  const handleResetSearch = useCallback(() => {
    setFilteredData(initialTableData)
    setHasSearched(false)
  }, [initialTableData])

  // 테이블 헤더 정의
  const headCells = useMemo(
    () => [
      {
        id: 'num',
        label: 'NO',
        align: 'center',
        cellAlign: 'center',
        width: '80px'
      },
      {
        id: 'counselTitle',
        label: '상담 유형',
        align: 'center',
        cellAlign: 'left'
      },
      {
        id: 'regDate',
        label: '등록일',
        align: 'center',
        cellAlign: 'center',
        width: '160px',
        type: 'date',
        dateLayout: 'horizontal',
        timeFormat: 'HH:mm'
      },
      {
        id: 'createName',
        label: '등록자',
        align: 'center',
        cellAlign: 'center',
        width: '120px'
      },
      {
        id: 'available',
        label: '사용여부',
        align: 'center',
        cellAlign: 'center',
        width: '100px',
        render: value => (value ? '사용' : '미사용')
      },
      {
        id: 'description',
        label: '설명',
        align: 'center',
        cellAlign: 'center',
        width: '60px',
        render: (value, row) =>
          row.description ? (
            <InfoTooltip
              content={row.description}
              color='var(--mui-palette-text-secondary)'
              icon='tabler-clipboard-list'
            />
          ) : (
            '-'
          )
      }
    ],
    []
  )

  const buttonList = useMemo(() => {
    return [
      { id: 'deleteRow' },
      { id: 'addRow' },
      { id: 'setting', name: '사용 설정' },
      { id: 'sampleDownload', name: '내보내기', icon: 'tabler-upload', variant: 'tonal', color: 'success' }
    ]
  }, [])

  const handleRowClick = row => {
    // edit 페이지로 이동
    router.push(`/brand/counsel/edit?brandId=${brandId}&counselId=${row.counselId}&tab=counsel+type`)
  }

  const handleButtonEvent = (event, { id, selected }) => {
    if (id === 'addRow') {
      router.push(`/brand/counsel/register?brandId=${brandId}&tab=counsel+type`)
    } else if (id === 'deleteRow') {
      if (selected.length === 0) return
      setDeleteAlertOpen(true)
    }
  }

  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <SearchFilterBox
          searchList={searchList}
          onSearch={handleSearch}
          initialSearchData={{}}
          onReset={handleResetSearch}
        />
      </Grid>
      <Grid size={12}>
        <BaseCard>
          <CustomTable
            title='상담 유형 목록'
            data={filteredData}
            headCells={headCells}
            onRowClick={handleRowClick}
            onSelectedChange={setSelectedIds}
            buttonList={buttonList}
            onButtonEvent={handleButtonEvent}
            emptyMessage={
              hasSearched && filteredData.length === 0
                ? '검색 결과가 없습니다.\n다른 조건으로 검색해보세요.'
                : '등록된 상담 유형이 없습니다.'
            }
          />
        </BaseCard>
      </Grid>
    </Grid>
  )
}

export default CounselType
