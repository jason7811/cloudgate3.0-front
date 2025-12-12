'use client'

import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { BrandCard, BrandCardContent } from '@brand/components'
import CustomTextField from '@core/components/mui/TextField'
import { Button } from '@mui/material'
import { CustomTable } from '@components/CustomTable'
import NoticeDialog from './shared/NoticeDialog'
import AlertTwc from '@components/AlertTwc/AlertTwc'
import { useCounselNotice } from '@/features/brand/brand-manager/hooks'

function CounselNotice() {
  const {
    isDialogOpen,
    selectedRow,
    dialogMode,
    selectedIds,
    setSelectedIds,
    deleteAlertOpen,
    deleteSuccessAlertOpen,
    searchData,
    filteredData,
    hasSearched,
    handleDialogClose,
    handleAddClick,
    handleDeleteClick,
    handleDeleteConfirm,
    handleDeleteSuccessAlertClose,
    handleChangeKeyword,
    handleSearch,
    handleResetSearch,
    handleRowClick
  } = useCounselNotice()

  // 헤더 정의 (checkbox 제외)
  const headCells = [
    { id: 'category', label: '분류', align: 'center', width: '120px' },
    {
      id: 'title',
      label: '제목',
      align: 'center',
      cellAlign: 'left',
      render: (value, row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {row.isPinned && <i className='tabler-pinned' style={{ fontSize: '16px' }} />}
          <span>{value}</span>
        </Box>
      )
    },
    {
      id: 'registeredDate',
      label: '등록일',
      align: 'center',
      width: '180px',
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

  // 정렬 가능한 컬럼 (: 등록일만)
  const sortableColumns = ['registeredDate']

  return (
    <>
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
          sortableColumns={sortableColumns}
          onRowClick={handleRowClick}
          onSelectedChange={setSelectedIds}
          onAddClick={handleAddClick}
          onDeleteClick={handleDeleteClick}
          emptyMessage='등록된 상담 공지 사항이 없습니다.'
          noSearchResultMessage={'검색 결과가 없습니다.\n다른 키워드로 검색해보세요.'}
          isNoSearchResult={hasSearched && filteredData.length === 0}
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
    </>
  )
}

export default CounselNotice
