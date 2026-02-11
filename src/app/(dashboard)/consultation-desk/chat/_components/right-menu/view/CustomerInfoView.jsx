import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid2'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import CustomTextField from '@core/components/mui/TextField'
import { useRightMenuController } from '../../shared'
import CounselDetailDialog from './CounselDetailDialog'

const EXTRA_INFO_CHIPS = [
  { key: 'MARKETING_AGREE', label: '마케팅 동의' },
  { key: 'SMS', label: 'SMS' },
  { key: 'MARKETING_APP_AGREE', label: '마케팅(APP) 동의' },
  { key: 'ONLINE_STAFF', label: '온라인 직원' },
  { key: 'EMPLOYEE', label: '임직원' }
]

/** 상담 내역 테이블 컬럼 (label, minWidth px, ratio 가중치 - 가로 늘어나면 이 비율로 분배) */
const CONSULTATION_HISTORY_COLUMNS = [
  { label: '날짜', minWidth: 84, ratio: 84 },
  { label: '상담지점', minWidth: 62, ratio: 62 },
  { label: '상담사', minWidth: 62, ratio: 62 },
  { label: '상담 내용', minWidth: 0, ratio: 110 },
  { label: '채널', minWidth: 52, ratio: 52 },
  { label: '상세', minWidth: 56, ratio: 56 }
]
const CONSULTATION_RATIO_SUM = CONSULTATION_HISTORY_COLUMNS.reduce((acc, col) => acc + col.ratio, 0)

/** 상담 내역 목데이터 */
const MOCK_CONSULTATION_HISTORY = [
  {
    id: 1,
    date: '2026-01-02',
    time: '16:05',
    store: '메가스토어메가스토어메가스토어',
    agent: '상담사 이름',
    title: '상담내역 제목이 들어갑니다. 상담내역 제목이 들어갑니다.',
    channel: '콜'
  },
  {
    id: 2,
    date: '2023-12-11',
    time: '16:05',
    store: '상봉점',
    agent: '홍길동',
    title: '상담내역 제목',
    channel: '챗봇'
  },
  {
    id: 3,
    date: '2023-12-11',
    time: '16:05',
    store: '상봉점',
    agent: '홍길동',
    title: '상담내역 제목',
    channel: '챗봇'
  },
  {
    id: 4,
    date: '2023-12-12',
    time: '16:15',
    store: '강남점',
    agent: '김철수',
    title: '상담내역 제목',
    channel: '콜'
  }
]

const CustomerInfoItem = ({ label, value, content }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        alignItems: 'center',
        gap: 3,
        py: '2px',
        px: 6
      }}
    >
      <Box sx={{ width: '80px', minWidth: '80px', flexShrink: 0 }}>
        <Typography variant='InputLabel' color='text.subtitle' sx={{ whiteSpace: 'nowrap' }}>
          {label}
        </Typography>
      </Box>
      {content ? (
        content
      ) : (
        <CustomTextField
          fullWidth
          name={value}
          placeholder='-'
          sx={{ width: '100%' }}
          InputProps={{
            readOnly: true
          }}
        />
      )}
    </Box>
  )
}

const CustomerInfoView = () => {
  const { customerExtraInfoSelected, toggleCustomerExtraInfoChip } = useRightMenuController()
  const [counselDetailOpen, setCounselDetailOpen] = useState(false)

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        height: '100%',
        overflowY: 'auto',
        overflowX: 'hidden'
      }}
    >
      <Box sx={{ py: '10px', flexShrink: 0 }}>
        <CustomerInfoItem label='이름' value='customerName' />
        <CustomerInfoItem label='전화번호' value='customerPhone' />
        <Box sx={{ py: '10px' }}>
          <CustomerInfoItem
            label='부가 정보'
            content={
              <Grid container spacing={1}>
                {EXTRA_INFO_CHIPS.map(chip => {
                  const selected = customerExtraInfoSelected.includes(chip.key)
                  return (
                    <Chip
                      key={chip.key}
                      label={chip.label}
                      size='small'
                      sx={{
                        backgroundColor: selected ? 'primary.lightOpacity' : 'action.selected',
                        color: selected ? 'primary.main' : 'text.primary',
                        transition: 'background-color 0.15s ease',
                        boxShadow: 'none'
                      }}
                    />
                  )
                })}
              </Grid>
            }
          />
        </Box>
        <CustomerInfoItem label='관리 점포' value='manageStore' />
        <CustomerInfoItem label='전담 직원' value='assignedAgent' />
      </Box>
      <Box sx={{ px: 6, pt: '10px', pb: 2, display: 'flex', flexDirection: 'column', gap: 1, flexShrink: 0 }}>
        <Typography variant='InputLabel' color='text.subtitle'>
          고객 약속 사항
        </Typography>
        <CustomTextField
          fullWidth
          name='customerNote'
          multiline
          rows={4}
          InputProps={{
            readOnly: true
          }}
        />
      </Box>
      <Box sx={{ display: 'flex', px: 6, flexShrink: 0, height: '46px', alignItems: 'center' }}>
        <Typography variant='h6'>상담 내역</Typography>
      </Box>
      <TableContainer
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          overflow: 'hidden',
          flexShrink: 0
        }}
      >
        <Table size='small' sx={{ width: '100%', tableLayout: 'fixed' }}>
          <colgroup>
            {CONSULTATION_HISTORY_COLUMNS.map(col => (
              <col
                key={col.label}
                style={{
                  minWidth: `${col.minWidth}px`,
                  width: `${(col.ratio / CONSULTATION_RATIO_SUM) * 100}%`
                }}
              />
            ))}
          </colgroup>
          <TableHead>
            <TableRow>
              {CONSULTATION_HISTORY_COLUMNS.map(col => (
                <TableCell
                  key={col.label}
                  sx={{
                    fontWeight: 700,
                    textAlign: 'center',
                    minWidth: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    px: 0,
                    height: '38px',
                    maxHeight: 50
                  }}
                >
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {MOCK_CONSULTATION_HISTORY.map(row => (
              <TableRow key={row.id}>
                <TableCell
                  sx={{
                    borderColor: 'divider',
                    textAlign: 'center',
                    minWidth: 0,
                    maxHeight: 50,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    px: 0
                  }}
                >
                  <Box
                    sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    <Box component='span' sx={{ display: 'block' }}>
                      {row.date}
                    </Box>
                    <Box component='span' sx={{ display: 'block', color: 'text.secondary' }}>
                      {row.time}
                    </Box>
                  </Box>
                </TableCell>
                <TableCell
                  sx={{
                    borderColor: 'divider',
                    textAlign: 'center',
                    minWidth: 0,
                    maxHeight: 50,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    px: 1
                  }}
                >
                  <Box
                    sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {row.store}
                  </Box>
                </TableCell>
                <TableCell
                  sx={{
                    borderColor: 'divider',
                    textAlign: 'center',
                    minWidth: 0,
                    maxHeight: 50,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    px: 1
                  }}
                >
                  <Box
                    sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {row.agent}
                  </Box>
                </TableCell>
                <TableCell
                  sx={{
                    borderColor: 'divider',
                    textAlign: 'center',
                    minWidth: 0,
                    maxHeight: 50,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    px: 1
                  }}
                >
                  <Box
                    sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {row.title}
                  </Box>
                </TableCell>
                <TableCell
                  sx={{
                    borderColor: 'divider',
                    textAlign: 'center',
                    minWidth: 0,
                    maxHeight: 50,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    px: 1
                  }}
                >
                  <Box
                    component='span'
                    sx={{
                      display: 'block',
                      minWidth: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {row.channel}
                  </Box>
                </TableCell>
                <TableCell
                  sx={{
                    borderColor: 'divider',
                    textAlign: 'center',
                    px: 1,
                    maxHeight: 50,
                    overflow: 'hidden'
                  }}
                >
                  <Chip
                    size='small'
                    variant='outlined'
                    color='primary'
                    clickable
                    onClick={() => setCounselDetailOpen(true)}
                    sx={{ maxWidth: 44, cursor: 'pointer' }}
                    label='보기'
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <CounselDetailDialog open={counselDetailOpen} onClose={() => setCounselDetailOpen(false)} />
    </Box>
  )
}

export default CustomerInfoView
