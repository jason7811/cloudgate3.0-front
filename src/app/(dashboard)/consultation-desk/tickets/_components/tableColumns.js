import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import { Typography } from '@mui/material'

/**
 * 테이블 컬럼 정의
 */
export const createTableColumns = () => [
  {
    id: 'branchName',
    label: '지점명',
    align: 'center',
    cellAlign: 'center',
    width: '100px',
  },
  {
    id: 'channel',
    label: '인입채널',
    align: 'center',
    cellAlign: 'center',
    width: '120px',
  },
  {
    id: 'priority',
    label: '우선순위',
    align: 'center',
    cellAlign: 'center',
    width: '100px',
    sortable: true,
  },
  {
    id: 'status',
    label: '티켓 상태',
    align: 'center',
    cellAlign: 'center',
    width: '100px',
    render: (value, row) => {
      return (
        <Typography variant='body2' color='text.primary'>
          {row.status?.desc || value?.desc || '-'}
        </Typography>
      )
    }
  },
  {
    id: 'ticketInfo',
    label: 'ID/제목/상담유형',
    align: 'center',
    cellAlign: 'left',
    sortable: true,
    sortKey: 'id',
    render: (value, row) => {
      const consultationType = row.consultationType
      const categoryText = consultationType?.category?.join(' > ') || ''
      const typeText = consultationType?.type || ''

      return (
        <Box>
          <Typography variant='body2' color='text.primary'>
            {row.id}
          </Typography>
          <Typography variant='body1Medium' color='text.primary'>
            {typeText}
          </Typography>
          <Typography
            variant='body2'
            color='text.secondary'
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical'
            }}
          >
            {categoryText}
          </Typography>
        </Box>
      )
    }
  },
  {
    id: 'customerInfo',
    label: '고객명/전화번호',
    align: 'center',
    cellAlign: 'center',
    render: (value, row) => {
      return (
        <Box>
          <Typography variant='body2' color='text.primary' sx={{ mb: 0.5 }}>
            {row.customerName}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {row.customerPhone}
          </Typography>
        </Box>
      )
    }
  },
  {
    id: 'assignee',
    label: '담당자',
    align: 'center',
    cellAlign: 'center',
    width: '100px',
  },
  {
    id: 'requestDate',
    label: '요청일자',
    align: 'center',
    cellAlign: 'center',
    width: '150px',
    sortable: true,
    type: 'date'
  },
  {
    id: 'updatedAt',
    label: '최근 업데이트',
    align: 'center',
    cellAlign: 'center',
    width: '150px',
    sortable: true,
    type: 'date'
  },
  {
    id: 'memo',
    label: '메모',
    align: 'center',
    cellAlign: 'center',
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
        {value || '-'}
      </Typography>
    )
  },
  {
    id: 'tags',
    label: '태그',
    align: 'center',
    cellAlign: 'center',
    render: (value, row) => {
      if (!row.tags || row.tags.length === 0) return '-'
      return (
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', justifyContent: 'center' }}>
          {row.tags.map((tag, index) => (
            <Chip key={index} label={tag} size='small' variant='tonal' />
          ))}
        </Box>
      )
    }
  }
]
