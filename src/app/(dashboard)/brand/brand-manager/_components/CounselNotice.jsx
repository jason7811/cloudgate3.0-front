'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { BrandCard, BrandCardContent } from '@brand/components'
import CustomTextField from '@core/components/mui/TextField'
import { Button } from '@mui/material'
import { CustomTable } from '@/components/display/CustomTable'
import NoticeDialog from './counsel-notice-tab/NoticeDialog'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'
import { getTableData } from '@/app/(dashboard)/brand/brand-manager/_components/shared/mockData'

function CounselNotice() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')

  // useCounselNotice 로직 통합
  const tableData = useMemo(() => getTableData(brandId), [brandId])

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedRow, setSelectedRow] = useState(null)
  const [dialogMode, setDialogMode] = useState('edit') // 'edit' or 'create'
  const [selectedIds, setSelectedIds] = useState([])
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false)
  const [deleteSuccessAlertOpen, setDeleteSuccessAlertOpen] = useState(false)

  // 검색 관련 상태
  const [searchData, setSearchData] = useState({
    keyword: ''
  })
  const [filteredData, setFilteredData] = useState(tableData)
  const [hasSearched, setHasSearched] = useState(false) // 검색 실행 여부

  // tableData가 변경되면 filteredData도 업데이트
  useEffect(() => {
    setFilteredData(tableData)
    setHasSearched(false)
  }, [tableData])

  const handleDialogClose = () => {
    setIsDialogOpen(false)
    setSelectedRow(null)
    setDialogMode('edit')
  }

  const handleAddClick = () => {
    setSelectedRow(null)
    setDialogMode('create')
    setIsDialogOpen(true)
  }

  const handleDeleteClick = () => {
    if (selectedIds.length > 0) {
      setDeleteAlertOpen(true)
    }
  }

  const handleDeleteConfirm = buttonName => {
    setDeleteAlertOpen(false)
    if (buttonName === 'ok') {
      // 추후 삭제 로직 추가
      setSelectedIds([])
      // 삭제 완료 alert 표시
      setDeleteSuccessAlertOpen(true)
    }
  }

  const handleDeleteSuccessAlertClose = () => {
    setDeleteSuccessAlertOpen(false)
  }

  // 검색어 입력 핸들러
  const handleChangeKeyword = useCallback(event => {
    const { value } = event.target
    setSearchData(prev => ({ ...prev, keyword: value }))
  }, [])

  // 검색 실행 핸들러
  const handleSearch = useCallback(() => {
    // 검색 데이터를 기반으로 필터링
    const keyword = searchData.keyword.trim().toLowerCase()

    if (!keyword) {
      // 검색어가 없으면 전체 데이터 표시
      setFilteredData(tableData)
      setHasSearched(false)
      return
    }

    // 검색 실행 표시
    setHasSearched(true)

    // 제목에서만 검색
    const filtered = tableData.filter(item => {
      return item.title?.toLowerCase().includes(keyword)
    })

    setFilteredData(filtered)

    // 실제 API 호출 여기서 처리
  }, [searchData, tableData])

  // 검색 초기화 핸들러
  const handleResetSearch = useCallback(() => {
    setSearchData({ keyword: '' })
    setFilteredData(tableData)
    setHasSearched(false)
  }, [tableData])

  const handleRowClick = row => {
    setSelectedRow(row)
    setDialogMode('edit')
    setIsDialogOpen(true)
  }

  // 헤더 정의 (checkbox 제외)
  const headCells = [
    { id: 'category', label: '분류', align: 'center', width: '120px' },
    {
      id: 'title',
      label: '제목',
      align: 'center',
      cellAlign: 'left',
      showPinnedIcon: true
    },
    {
      id: 'registeredDate',
      label: '등록일',
      align: 'center',
      width: '180px',
      sortable: true, // 정렬 가능
      render: value => {
        if (!value) return value
        const [date, time] = value.split(' ')
        return (
          <Box sx={{ display: 'inline-flex', flexDirection: 'row', alignItems: 'center', gap: '2px' }}>
            <Typography variant='body2' color='text.primary'>
              {date}
            </Typography>
            {time && (
              <Typography variant='body2' color='text.secondary'>
                {time}
              </Typography>
            )}
          </Box>
        )
      }
    },
    {
      id: 'isExposed',
      label: '노출여부',
      align: 'center',
      width: '120px',
      render: value => (value ? '노출' : '비노출')
    }
  ]

  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <BrandCard>
          <BrandCardContent>
            <CustomTextField
              fullWidth
              placeholder='검색어를 입력하세요.'
              labelText='검색'
              value={searchData.keyword || ''}
              onChange={handleChangeKeyword}
              onKeyDown={event => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  handleSearch()
                }
              }}
            />

            <Grid sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
              <Button variant='tonal' color='secondary' onClick={handleResetSearch}>
                검색 초기화
              </Button>
              <Button variant='contained' color='primary' onClick={handleSearch}>
                검색
              </Button>
            </Grid>
          </BrandCardContent>
        </BrandCard>
        <BrandCard>
          <CustomTable
            title='공지사항 목록'
            data={filteredData}
            headCells={headCells}
            onRowClick={handleRowClick}
            onSelectedChange={setSelectedIds}
            onAddClick={handleAddClick}
            onDeleteClick={handleDeleteClick}
            emptyMessage={
              hasSearched && filteredData.length === 0
                ? '검색 결과가 없습니다.\n다른 키워드로 검색해보세요.'
                : '등록된 상담 공지 사항이 없습니다.'
            }
            isActionActive={isDialogOpen}
          />
        </BrandCard>
        <NoticeDialog open={isDialogOpen} onClose={handleDialogClose} data={selectedRow} mode={dialogMode} />
        <AlertTwc
          message='정말로 삭제하시겠습니까?'
          isOpen={deleteAlertOpen}
          useCancel={true}
          callbackAlertEvent={handleDeleteConfirm}
        />
        <AlertTwc
          message='상담 공지사항이 삭제되었습니다.'
          isOpen={deleteSuccessAlertOpen}
          callbackAlertEvent={handleDeleteSuccessAlertClose}
        />
      </Grid>
    </Grid>
  )
}

export default CounselNotice
