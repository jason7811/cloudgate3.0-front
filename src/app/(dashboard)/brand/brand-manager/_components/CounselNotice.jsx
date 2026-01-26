'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

/* MUI Components */
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

/* Custom Components */
import { BaseCard, BaseCardContent } from '@brand/components'
import { CustomTable } from '@/components/display/CustomTable'
import { SearchFilterBox } from '@/components/forms/SearchFilterBox'
import NoticeDialog from './counsel-notice-tab/NoticeDialog'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'
// import { getTableData } from '@/app/(dashboard)/brand/brand-manager/_components/shared/mockData'

/* brand API Imports */
import api from '@/api/brandApi'

function CounselNotice() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')

  // useCounselNotice 로직 통합
  // const tableData = useMemo(() => getTableData(brandId), [brandId])

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedRow, setSelectedRow] = useState(null)
  const [dialogMode, setDialogMode] = useState('edit') // 'edit' or 'create'
  const [selectedIds, setSelectedIds] = useState([])
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false)
  const [deleteSuccessAlertOpen, setDeleteSuccessAlertOpen] = useState(false)

  // 검색 관련 상태
  const [tableData, setTableData] = useState([]) // 원본 데이터
  const [filteredData, setFilteredData] = useState([])
  const [hasSearched, setHasSearched] = useState(false) // 검색 실행 여부
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(15)
  // 검색 필터 리스트 정의
  const searchList = useMemo(
    () => [
      {
        id: 'keyword',
        type: 'textField',
        label: '검색',
        placeholder: '검색어를 입력하세요.',
        data: '검색어를 입력하세요.',
        flexGrow: true
      }
    ],
    []
  )

  useEffect(() => {
    let mounted = true

    const Data = {
      sendData: {
        brandId: brandId,
        page: page,
        size: rowsPerPage,
        title: ''
      }
    }

    api
      .brandManagement()
      .searchConsultationNotices(Data)
      .then(res => {
        console.log('CounselNotice: 설문조사 목록 검색 res ->', res)
        if (!mounted) return
        const payload = res?.data?.data ?? res?.data ?? res

        if (payload) {
          setTableData(payload)
          setFilteredData(payload)
          setHasSearched(false)
        }
      })
      .catch(err => console.log('CounselNotice: 설문조사 목록 검색 error ->', err))

    return () => {
      mounted = false
    }
  }, [brandId, page, rowsPerPage])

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
      // TODO: 삭제 로직 추가
      setSelectedIds([])

      // 삭제 완료 alert 표시
      setDeleteSuccessAlertOpen(true)
    }
  }

  const handleDeleteSuccessAlertClose = () => {
    setDeleteSuccessAlertOpen(false)
  }

  const handleChangePage = (event, newPage) => {
    // console.log('페이지 변경:', newPage)
    setPage(newPage)
  }

  const handleChangeRowsPerPage = event => {
    // console.log('페이지네이션 행 수:', event.target.value)
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(1)
  }

  // 검색 실행 핸들러
  const handleSearch = useCallback(
    filters => {
      const keyword = (filters.keyword || '').trim()

      // 검색어 없을 경우 → 전체 목록 재조회
      if (!keyword) {
        setFilteredData(tableData)
        setHasSearched(false)
        return
      }

      setHasSearched(true)

      const Data = {
        sendData: {
          brandId: brandId,
          page: page,
          size: rowsPerPage,
          title: keyword
        }
      }

      api
        .brandManagement()
        .searchConsultationNotices(Data)
        .then(res => {
          console.log('CounselNotice 검색 결과 ->', res)

          const payload = res?.data?.data ?? res?.data ?? res

          if (Array.isArray(payload)) {
            setFilteredData(payload)
          } else {
            setFilteredData([])
          }
        })
        .catch(err => {
          console.error('CounselNotice 검색 error ->', err)
          setFilteredData([])
        })
    },
    [brandId, tableData]
  )

  // 검색 초기화 핸들러
  const handleResetSearch = useCallback(() => {
    setFilteredData(tableData)
    setHasSearched(false)
  }, [tableData])

  // 행 클릭 핸들러 (모달 열기 등 동작)
  const handleRowClick = row => {
    console.log('행 클릭', row)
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
      showPinnedIcon: 'true'
    },
    {
      id: 'createDate',
      label: '등록일',
      align: 'center',
      width: '180px',
      sortable: true, // 정렬 가능
      type: 'date',
      dateLayout: 'horizontal'
    },
    {
      id: 'status',
      label: '노출여부',
      align: 'center',
      width: '120px',
      render: value => (value === 'SHOW' ? '노출' : '비노출')
    }
  ]

  const handleButtonEvent = useCallback((event, data) => {
    console.log('버튼 콜백 이벤트:', data)

    if (data.id === 'deleteRow') {
      if (data.selected && data.selected.length > 0) {
        // 선택된 항목들을 selectedIds에 설정
        setSelectedIds(data.selected)
        const idsString = selectedIds.join(',')
        const Data = {
          sendData: {
            ids: idsString
          }
        }

        api
          .brandManagement()
          .deleteConsultationNotice(Data)
          .then(res => {
            try {
              if (res.data.code === 0) {
                // this.$alertMsg('삭제 되었습니다.')
                const payload = res?.data?.data ?? res?.data ?? res

                if (Array.isArray(payload)) {
                  setFilteredData(payload)
                } else {
                  setFilteredData([])
                }
              } else {
                // this.$alertMsg(data.message)
              }
            } catch (e) {
              console.log(e)
            }
          })
          .catch(err => {
            console.error('CounselNotice 항목 삭제 error ->', err)
          })
      }
    } else if (data.id === 'addRow') {
      handleAddClick()
    }
  }, [])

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
            title='공지사항 목록'
            data={filteredData}
            headCells={headCells}
            buttonList={[{ id: 'deleteRow' }, { id: 'addRow' }]}
            onRowClick={handleRowClick}
            onButtonEvent={handleButtonEvent}
            isActionActive={isDialogOpen} // 모달 열림 여부 체크 (해당 상태에 따라서 테이블 셀 배경 색상 적용/해제)
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            emptyMessage={
              hasSearched && filteredData.length === 0
                ? '검색 결과가 없습니다.\n다른 키워드로 검색해보세요.'
                : '등록된 상담 공지 사항이 없습니다.'
            }
          />
        </BaseCard>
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
