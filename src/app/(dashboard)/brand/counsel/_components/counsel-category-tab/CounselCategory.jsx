'use client'

import { useState, useMemo, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Grid from '@mui/material/Grid2'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormLabel from '@mui/material/FormLabel'
import IconButton from '@mui/material/IconButton'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'

import { SearchFilterBox } from '@/components/forms/SearchFilterBox'
import { CustomTable } from '@/components/display/CustomTable'
import { BaseCard } from '@/@brand/components'

import { mockCounselCategoryResponse } from '@/app/(dashboard)/brand/counsel/_components/shared/mockData'
import { parseDateTime } from '@/utils/date/parseDateTime'

function CounselCategory() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')

  const initialTableData = useMemo(() => {
    const list = mockCounselCategoryResponse?.[brandId] ?? []
    return list.map((item, idx) => ({ ...item, id: item.counselId, num: idx + 1 }))
  }, [brandId])

  const [filteredData, setFilteredData] = useState(initialTableData)
  const [hasSearched, setHasSearched] = useState(false)
  const [selectedRow, setSelectedRow] = useState(null)
  const [dialogMode, setDialogMode] = useState('edit')
  const [selectedIds, setSelectedIds] = useState([])
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false)
  const [deleteSuccessAlertOpen, setDeleteSuccessAlertOpen] = useState(false)

  // 검색 필터 리스트 정의
  const searchList = useMemo(
    () => [
      {
        id: 'dateRange',
        type: 'datePreset',
        label: '검색 기간',
        useAllPreset: true,
        breakpoints: { size: 9 },
        defaultPreset: true,
        useAll: true
      },
      {
        id: 'available',
        type: 'custom',
        breakpoints: { size: 3 },
        defaultValue: 'all',
        render: (value, allSearchData, updateSearchData) => {
          return (
            <FormControl component='fieldset' sx={{ width: '100%' }}>
              <FormLabel component='legend'>사용 여부</FormLabel>
              <RadioGroup
                row
                value={value ?? 'all'}
                onChange={event => updateSearchData({ available: event.target.value })}
              >
                <FormControlLabel value='Y' control={<Radio />} label='사용' />
                <FormControlLabel value='N' control={<Radio />} label='사용안함' />
              </RadioGroup>
            </FormControl>
          )
        }
      },
       {
        id: 'counselType',
        type: 'select',
        label: '상담 채널',
        placeholder: '전체 채널',
        useAll: true,
        defaultValue: 'all',
        breakpoints: { size: 12 },
        data: [
          { id: 'TALK_MAIL', name: '채팅/메일' }
          // 필요 시 타입 추가
        ]
      },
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
        width: '80px',
      },
      {
        id: 'counselTitle',
        label: '상담 유형',
        align: 'center',
        cellAlign: 'left',
      },
      {
        id: 'regDate',
        label: '등록일',
        align: 'center',
        cellAlign: 'center',
        width: '160px',
        type: 'date',
        dateFormat: 'horizontal'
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
        render: (value, row) => (
          <IconButton
            size='small'
            onClick={e => {
              e.stopPropagation()
              // TODO: 설명 툴팁 또는 다이얼로그 표시
              console.log('설명:', row.description)
            }}
          >
            <i className='tabler-clipboard-list' style={{ fontSize: '20px', color: 'var(--mui-palette-text-secondary)' }} />
          </IconButton>
        )
      }
    ],
    []
  )

  const buttonList = useMemo(() => {
    return [
      {id: 'deleteRow'},
      {id: 'addRow'},
      {id: 'setting', name: '사용 설정'},
      {id: 'sampleDownload', name: '내보내기', icon: 'tabler-upload', variant: 'tonal', color: 'success'}
    ]
  }, [])

  const handleRowClick = row => {
    setSelectedRow(row)
    setDialogMode('edit')
  }

  const handleButtonEvent = (event, { id, selected }) => {
    if (id === 'add') {
      setSelectedRow(null)
      setDialogMode('add')
      // TODO: 다이얼로그 열기
    } else if (id === 'delete') {
      if (selected.length === 0) return
      setDeleteAlertOpen(true)
    }
  }

  

  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <SearchFilterBox searchList={searchList} onSearch={handleSearch} initialSearchData={{}} onReset={handleResetSearch} />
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
          emptyMessage={hasSearched && filteredData.length === 0 ? '검색 결과가 없습니다.\n다른 조건으로 검색해보세요.' : '등록된 상담 유형이 없습니다.'}
        /></BaseCard>
      </Grid>
    </Grid>
  )
}

export default CounselCategory