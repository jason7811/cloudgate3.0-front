import CustomTable from '@/components/CustomTable/CustomTable'
import { Box, Typography } from '@mui/material'

/**
 * 어시스턴트 FAQ 리스트 컴포넌트
 */
export const AssistantFaqList = ({ faqs = [], isActive = false }) => {
  // 헤더 정의
  const headCells = [
    {
      id: 'category',
      label: '카테고리',
      align: 'center',
      cellAlign: 'center',
      width: '230px',
      render: (value, row) => {
        const categoryPath = [row.category, row.subCategory, row.detailCategory].filter(Boolean).join(' > ')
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

  // 이용중일 때는 추가/삭제 버튼 비활성화
  const handleAddClick = isActive
    ? undefined
    : () => {
        // TODO: FAQ 추가 로직
        console.log('FAQ 추가')
      }
  const handleDeleteClick = isActive
    ? undefined
    : () => {
        // TODO: FAQ 삭제 로직
        console.log('FAQ 삭제')
      }

  return (
    <CustomTable
      title={title}
      data={faqs}
      headCells={headCells}
      emptyMessage='등록된 FAQ가 없습니다.'
      useSampleDownload={true}
      onSampleDownloadClick={handleSampleDownloadClick}
      onAddClick={handleAddClick}
      onDeleteClick={handleDeleteClick}
      disabled={isActive}
    />
  )
}

export default AssistantFaqList
