import { useState, useCallback, useMemo, useEffect } from 'react'
import { getTableData } from '../lib/mockData'

export const useCounselNotice = brandId => {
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

  return {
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
  }
}
