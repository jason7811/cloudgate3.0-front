'use client'

import { useState } from 'react'
import CustomTable from '@/components/CustomTable/CustomTable'
import { Box, Typography } from '@mui/material'
import FaqDialog from './FaqDialog'
import { categoryOptions, subCategoryOptions, detailCategoryOptions } from '@features/brand/ai-service/lib/categoryData'

// ID로 카테고리 이름 찾기
const getCategoryName = id => {
  const found = categoryOptions.find(opt => opt.id === id)
  return found?.name || id
}

const getSubCategoryName = (categoryId, subCategoryId) => {
  const subOptions = subCategoryOptions[categoryId] || []
  const found = subOptions.find(opt => opt.id === subCategoryId)
  return found?.name || subCategoryId
}

const getDetailCategoryName = (subCategoryId, detailCategoryId) => {
  const detailOptions = detailCategoryOptions[subCategoryId] || []
  const found = detailOptions.find(opt => opt.id === detailCategoryId)
  return found?.name || detailCategoryId
}

/**
 * 어시스턴트 FAQ 리스트 컴포넌트
 */
export const AssistantFaqList = ({ faqs = [], isActive = false }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedFaq, setSelectedFaq] = useState(null)
  // 헤더 정의
  const headCells = [
    {
      id: 'category',
      label: '카테고리',
      align: 'center',
      cellAlign: 'center',
      width: '230px',
      render: (value, row) => {
        const categoryName = getCategoryName(row.category)
        const subCategoryName = getSubCategoryName(row.category, row.subCategory)
        const detailCategoryName = getDetailCategoryName(row.subCategory, row.detailCategory)
        const categoryPath = [categoryName, subCategoryName, detailCategoryName].filter(Boolean).join(' > ')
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
        {faqs.length}
      </Box>
      )
    </>
  )

  // 샘플 다운로드 핸들러
  const handleSampleDownloadClick = () => {
    console.log('샘플 다운로드')
  }

  // FAQ 추가 핸들러
  const handleAddClick = isActive
    ? undefined
    : () => {
        setSelectedFaq(null)
        setIsDialogOpen(true)
      }

  // FAQ 수정 핸들러
  const handleRowClick = isActive
    ? undefined
    : row => {
        setSelectedFaq(row)
        setIsDialogOpen(true)
      }

  // FAQ 삭제 핸들러
  const handleDeleteClick = isActive
    ? undefined
    : () => {
        // TODO: FAQ 삭제 로직
        console.log('FAQ 삭제')
      }

  // FAQ 저장 핸들러
  const handleSave = data => {
    if (selectedFaq) {
      // 수정
      console.log('FAQ 수정', data)
    } else {
      // 등록
      console.log('FAQ 등록', data)
    }
      }

  return (
    <>
    <CustomTable
      title={title}
      data={faqs}
      headCells={headCells}
      emptyMessage='등록된 FAQ가 없습니다.'
      useSampleDownload={true}
      onSampleDownloadClick={handleSampleDownloadClick}
      onAddClick={handleAddClick}
      onDeleteClick={handleDeleteClick}
        onRowClick={handleRowClick}
      disabled={isActive}
    />
      <FaqDialog
        isOpen={isDialogOpen}
        callbackClose={() => setIsDialogOpen(false)}
        faqData={selectedFaq}
        onSave={handleSave}
      />
    </>
  )
}

export default AssistantFaqList
