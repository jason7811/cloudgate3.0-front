'use client'

import { useMemo } from 'react'
import CustomTable from '@/components/display/CustomTable/CustomTable'
import { Box, Typography } from '@mui/material'
import FaqDialog from './FaqDialog'
import { useFaqList } from '@features/brand/ai-service/hooks'
import { getCategoryPath } from '@features/brand/ai-service/lib/utils'

/**
 * 어시스턴트 FAQ 리스트 컴포넌트
 */
export const AssistantFaqList = ({ faqs = [], isActive = false, onSave }) => {
  // createdAt 기준 최신순 정렬
  const sortedFaqs = useMemo(() => {
    return [...faqs].sort((a, b) => {
      const dateA = new Date(a.createdAt || a.updatedAt || 0)
      const dateB = new Date(b.createdAt || b.updatedAt || 0)
      return dateB - dateA // 최신순 (내림차순)
    })
  }, [faqs])
  // FAQ 리스트 관리 비즈니스 로직
  const {
    isDialogOpen,
    selectedFaq,
    handleAddClick,
    handleRowClick,
    handleDeleteClick,
    handleDialogClose,
    handleSave
  } = useFaqList({ isActive, onSave })
  // 헤더 정의
  const headCells = [
    {
      id: 'category',
      label: '카테고리',
      align: 'center',
      cellAlign: 'center',
      width: '230px',
      render: (value, row) => {
        const categoryPath = getCategoryPath(row.category, row.subCategory, row.detailCategory)
        return (
          <Typography
            variant='body2'
            color='text.primary'
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              wordBreak: 'break-word',
              marginLeft: '6px'
            }}
          >
            {categoryPath}
          </Typography>
        )
      }
    },
    {
      id: 'question',
      label: '질문',
      align: 'center',
      cellAlign: 'left',
      render: value => (
        <Typography
          variant='body2'
          color='text.primary'
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            wordBreak: 'break-word'
          }}
        >
          {value}
        </Typography>
      )
    },
    {
      id: 'adoptionCount',
      label: '답변 채택 수',
      align: 'center',
      width: '120px',
      render: value => (
        <Typography variant='body2' color='text.primary'>
          {value?.toLocaleString() || 0}
        </Typography>
      )
    },
    {
      id: 'updatedAt',
      label: '업데이트일',
      align: 'center',
      width: '130px',
      render: value => (
        <Typography variant='body2' color='text.primary'>
          {value}
        </Typography>
      )
    }
  ]

  // 타이틀 JSX (숫자 부분만 primary 색상)
  const title = (
    <>
      등록된 FAQ(
      <Box component='span' sx={{ color: 'primary.main' }}>
        {sortedFaqs.length}
      </Box>
      )
    </>
  )

  // 샘플 다운로드 핸들러
  const handleSampleDownloadClick = () => {
    console.log('샘플 다운로드')
  }

  return (
    <>
      <CustomTable
        title={title}
        data={sortedFaqs}
        headCells={headCells}
        emptyMessage='등록된 FAQ가 없습니다.'
        useSampleDownload={true}
        onSampleDownloadClick={handleSampleDownloadClick}
        onAddClick={handleAddClick}
        onDeleteClick={handleDeleteClick}
        onRowClick={handleRowClick}
        disabled={isActive}
        isActionActive={isDialogOpen}
      />
      <FaqDialog
        isOpen={isDialogOpen}
        callbackClose={handleDialogClose}
        faqData={selectedFaq}
        onSave={handleSave}
        isReadOnly={isActive}
        channel={selectedFaq}
      />
    </>
  )
}

export default AssistantFaqList
