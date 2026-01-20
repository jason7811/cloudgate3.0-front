'use client'

import { useState, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'

import { SearchFilterBox } from '@/components/forms/SearchFilterBox'
import { CustomTable } from '@/components/display/CustomTable'
import { BaseCard } from '@/@brand/components'

// 목 데이터
const mockCounselCategoryData = [
  {
    id: 1,
    num: 1,
    categoryType: '상품 문의',
    registeredDate: '2024.01.15',
    registrant: '홍길동',
    isActive: true,
    description: '상품 관련 문의사항을 처리하는 상담 유형입니다.'
  },
  {
    id: 2,
    num: 2,
    categoryType: '배송 문의',
    registeredDate: '2024.01.16',
    registrant: '김철수',
    isActive: true,
    description: '배송 및 배송 관련 문의사항을 처리하는 상담 유형입니다.'
  },
  {
    id: 3,
    num: 3,
    categoryType: '교환/반품',
    registeredDate: '2024.01.17',
    registrant: '이영희',
    isActive: false,
    description: '교환 및 반품 관련 문의사항을 처리하는 상담 유형입니다.'
  },
  {
    id: 4,
    num: 4,
    categoryType: '결제 문의',
    registeredDate: '2024.01.18',
    registrant: '박민수',
    isActive: true,
    description: '결제 관련 문의사항을 처리하는 상담 유형입니다.'
  },
  {
    id: 5,
    num: 5,
    categoryType: '기타 문의',
    registeredDate: '2024.01.19',
    registrant: '최지영',
    isActive: true,
    description: '기타 문의사항을 처리하는 상담 유형입니다.'
  }
]

function CounselCategory() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  
  const [searchList, setSearchList] = useState([])
  const [filteredData, setFilteredData] = useState(mockCounselCategoryData)
  const [hasSearched, setHasSearched] = useState(false)
  const [selectedRow, setSelectedRow] = useState(null)
  const [dialogMode, setDialogMode] = useState('edit')
  const [selectedIds, setSelectedIds] = useState([])
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false)
  const [deleteSuccessAlertOpen, setDeleteSuccessAlertOpen] = useState(false)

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
        id: 'categoryType',
        label: '상담 유형',
        align: 'center',
        cellAlign: 'left',
      },
      {
        id: 'registeredDate',
        label: '등록일',
        align: 'center',
        cellAlign: 'center',
        width: '140px',
      },
      {
        id: 'registrant',
        label: '등록자',
        align: 'center',
        cellAlign: 'center',
        width: '120px'
      },
      {
        id: 'isActive',
        label: '사용여부',
        align: 'center',
        cellAlign: 'center',
        width: '120px',
        render: value => (
          <Chip
            label={value ? '사용' : '미사용'}
            color={value ? 'success' : 'default'}
            size='small'
            sx={{ minWidth: '60px' }}
          />
        )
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
            <i className='tabler-info-circle' style={{ fontSize: '20px', color: 'var(--mui-palette-text-secondary)' }} />
          </IconButton>
        )
      }
    ],
    []
  )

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
        <SearchFilterBox searchList={searchList} setFilteredData={setFilteredData} setHasSearched={setHasSearched} />
      </Grid>
      <Grid size={12}>
      <BaseCard>
        <CustomTable
          title='상담 유형 목록'
          data={filteredData}
          headCells={headCells}
          onRowClick={handleRowClick}
          onSelectedChange={setSelectedIds}
          buttonList={[
            { id: 'add', name: '추가', icon: 'tabler-plus' },
            { id: 'delete', name: '삭제', icon: 'tabler-trash', useSelNum: true }
          ]}
          onButtonEvent={handleButtonEvent}
          emptyMessage='등록된 상담 유형이 없습니다.'
        /></BaseCard>
      </Grid>
    </Grid>
  )
}

export default CounselCategory