import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import { Typography } from '@mui/material'

/**
 * 테이블 컬럼 정의
 */
export const createTableColumns = () => [
  {
    id: 'brandName',
    label: '지점명',
    align: 'center',
    cellAlign: 'center',
    width: '100px'
  },
  {
    id: 'incomingChannel',
    label: '인입채널',
    align: 'center',
    cellAlign: 'center',
    width: '120px',
    render: (value, row) => (
      <Typography variant='body2' color='text.primary'>
        {row.incomingChannel?.desc ?? value?.desc ?? '-'}
      </Typography>
    )
  },
  {
    id: 'priority',
    label: '우선순위',
    align: 'center',
    cellAlign: 'center',
    width: '100px',
    sortable: true,
    render: (value, row) => (
      <Typography variant='body2' color='text.primary'>
        {row.priority?.desc ?? value?.desc ?? '-'}
      </Typography>
    )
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
      const taskTypes = row.taskTypes ?? []
      const typeText =
        taskTypes
          .map(t => t?.name ?? t?.desc)
          .filter(Boolean)
          .join(', ') || '-'

      return (
        <Box>
          <Typography variant='body2' color='text.primary'>
            {row.dispId ?? row.id}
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
            {row.subject ?? '-'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {typeText}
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
      const customer = row.customer
      return (
        <Box>
          <Typography variant='body2' color='text.primary' sx={{ mb: 0.5 }}>
            {customer?.name ?? '-'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {customer?.phoneNumber ?? '-'}
          </Typography>
        </Box>
      )
    }
  },
  {
    id: 'agent',
    label: '담당자',
    align: 'center',
    cellAlign: 'center',
    width: '100px',
    render: (value, row) => (
      <Typography variant='body2' color='text.primary'>
        {row.agent?.name ?? value?.name ?? '-'}
      </Typography>
    )
  },
  {
    id: 'createDate',
    label: '요청일자',
    align: 'center',
    cellAlign: 'center',
    width: '150px',
    sortable: true,
    sortKey: 'createDate',
    type: 'date'
  },
  {
    id: 'modifyDate',
    label: '최근 업데이트',
    align: 'center',
    cellAlign: 'center',
    width: '150px',
    sortable: true,
    sortKey: 'modifyDate',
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
      const label = tag =>
        typeof tag === 'object' && tag != null ? (tag?.text ?? tag?.name ?? tag?.desc ?? '-') : String(tag ?? '')
      return (
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', justifyContent: 'center' }}>
          {row.tags.map(tag => (
            <Chip key={tag?.id ?? tag?.text ?? tag} label={label(tag)} size='small' variant='tonal' />
          ))}
        </Box>
      )
    }
  }
]
