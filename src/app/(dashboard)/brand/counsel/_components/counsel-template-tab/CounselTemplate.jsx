'use client'

import { useState, useMemo, useCallback } from 'react'

import { useSearchParams, useRouter } from 'next/navigation'

import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'

import { SearchFilterBox } from '@/components/forms/SearchFilterBox'
import { CustomTable } from '@/components/display/CustomTable'
import { BaseCard } from '@/@brand/components'

import { mockCounselTemplateResponse } from '@/app/(dashboard)/brand/counsel/_components/shared/mockData'
import { parseDateTime } from '@/utils/date/parseDateTime'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'

function CounselTemplate() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const router = useRouter()

  // * api response 데이터를 테이블 형식으로 변환
  const initialTableData = useMemo(() => {
    const list = mockCounselTemplateResponse?.[brandId] ?? []

    // * 최종 변환 형태
    return list.map((item, idx) => ({
      id: item.id,
      num: idx + 1,
      templateName: item.question, // 템플릿명
      answer: item.answer,
      regDate: item.createDate, // 등록일
      createName: item.modifyByName, // 등록자
      displayStatus: item.displayStatus, // 사용 여부
      type: item.type,
      tags: item.tags
    }))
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
        breakpoints: { size: 12 },
        defaultPreset: true,
        useAll: true
      },

      {
        id: 'searchFilters',
        type: 'select',
        data: [
          { id: 'templateName', name: '템플릿명' },
          { id: 'templateContent', name: '템플릿 내용' }
        ],
        label: '검색 조건',
        breakpoints: { size: 2.3 },
        placeholder: '검색 조건',
        defaultValue: 'all',
        useAll: true
      },
      {
        id: 'keyword',
        type: 'textField',
        breakpoints: { size: 7.2 },
        placeholder: '검색어를 입력하세요.'
      },
      {
        id: 'displayStatus',
        type: 'radio',
        label: '사용 여부',
        data: [
          { id: 'Y', name: '사용' },
          { id: 'N', name: '사용 안 함' }
        ],
        breakpoints: { size: 2.5 },
        defaultValue: 'Y',
        isRow: true
      }
    ],
    []
  )

  const handleSearch = useCallback(
    filters => {
      const keyword = (filters.keyword || '').trim().toLowerCase()
      const displayStatus = filters.displayStatus
      const startDate = filters.dateRange?.startDate
      const endDate = filters.dateRange?.endDate

      const filtered = initialTableData.filter(item => {
        // 사용 여부 필터링
        if (displayStatus === 'Y' && item.displayStatus !== true) return false
        if (displayStatus === 'N' && item.displayStatus !== false) return false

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

        // 키워드 검색 (템플릿명)
        if (keyword && !item.templateName?.toLowerCase().includes(keyword)) return false

        return true
      })

      setFilteredData(filtered)
      setHasSearched(Boolean(keyword || (displayStatus && displayStatus !== 'all') || (startDate && endDate)))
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
        id: 'templateName',
        label: '템플릿명',
        align: 'center',
        cellAlign: 'left',
        render: value => (
          <Box
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: '100%'
            }}
          >
            {value}
          </Box>
        )
      },
      {
        id: 'regDate',
        label: '등록일',
        align: 'center',
        cellAlign: 'center',
        width: '160px',
        type: 'date',
        dateLayout: 'horizontal',
        timeFormat: 'HH:mm',
        defaultPreset: false,
        useAll: true
      },
      {
        id: 'createName',
        label: '등록자',
        align: 'center',
        cellAlign: 'center',
        width: '120px'
      },
      {
        id: 'displayStatus',
        label: '사용여부',
        align: 'center',
        cellAlign: 'center',
        width: '100px',
        render: value => (value ? '사용' : '미사용')
      },
      {
        id: 'description',
        label: '상세',
        align: 'center',
        cellAlign: 'center',
        width: '60px',
        render: (value, row) =>
          row.answer ? (
            <InfoTooltip content={row.answer} color='var(--mui-palette-text-secondary)' icon='tabler-report-search' />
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
    router.push(`/brand/counsel/edit?brandId=${brandId}&templateId=${row.id}&tab=counsel+template`)
  }

  const handleButtonEvent = (event, { id, selected }) => {
    if (id === 'addRow') {
      router.push(`/brand/counsel/register?brandId=${brandId}&tab=counsel+template`)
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
            title='템플릿 목록'
            data={filteredData}
            headCells={headCells}
            onRowClick={handleRowClick}
            onSelectedChange={setSelectedIds}
            buttonList={buttonList}
            onButtonEvent={handleButtonEvent}
            emptyMessage={
              hasSearched && filteredData.length === 0
                ? '검색 결과가 없습니다.\n다른 조건으로 검색해보세요.'
                : '등록된 템플릿이 없습니다.'
            }
          />
        </BaseCard>
      </Grid>
    </Grid>
  )
}

export default CounselTemplate
