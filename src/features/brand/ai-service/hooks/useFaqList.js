import { useState, useCallback } from 'react'

/**
 * isActive에 따라 핸들러를 활성화/비활성화하는 헬퍼 함수
 */
const createHandler = (isActive, handler) => (isActive ? undefined : handler)

/**
 * FAQ 리스트 관리 비즈니스 로직 훅
 * - 다이얼로그 상태 관리
 * - 선택된 FAQ 관리
 * - 핸들러 함수들
 */
export const useFaqList = ({ isActive = false, onSave }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedFaq, setSelectedFaq] = useState(null)

  // 다이얼로그 열기 공통 핸들러
  const handleOpenDialog = useCallback(faq => {
    setSelectedFaq(faq)
    setIsDialogOpen(true)
  }, [])

  // FAQ 추가 핸들러 (isActive일 때는 비활성화)
  const handleAddClick = createHandler(isActive, () => handleOpenDialog(null))

  // FAQ 조회 핸들러 (isActive와 무관하게 항상 작동)
  const handleRowClick = handleOpenDialog

  // FAQ 삭제 핸들러
  const handleDeleteClick = createHandler(
    isActive,
    useCallback(() => {
      // TODO: FAQ 삭제 로직
      console.log('FAQ 삭제')
    }, [])
  )

  // 다이얼로그 닫기 핸들러
  const handleDialogClose = useCallback(() => {
    setIsDialogOpen(false)
    setSelectedFaq(null)
  }, [])

  // FAQ 저장 핸들러
  const handleSave = useCallback(
    data => {
      if (selectedFaq) {
        // 수정
        console.log('FAQ 수정', data)
      } else {
        // 등록
        console.log('FAQ 등록', data)
      }
      onSave?.(data, selectedFaq)
      handleDialogClose()
    },
    [selectedFaq, onSave, handleDialogClose]
  )

  return {
    // 상태
    isDialogOpen,
    selectedFaq,
    // 핸들러
    handleAddClick,
    handleRowClick,
    handleDeleteClick,
    handleDialogClose,
    handleSave
  }
}
