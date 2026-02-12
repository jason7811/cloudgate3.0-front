import Box from '@mui/material/Box'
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
import BaseInfoItem from '../../ui/BaseInfoItem'
import TableEmptyState from '../../ui/TableEmptyState'
import {
  CONSULTATION_HISTORY_COLUMNS,
  CONSULTATION_RATIO_SUM,
  EXTRA_INFO_CHIPS,
  TABLE_BODY_CELL_SX,
  TABLE_HEAD_CELL_SX
} from './constants'

const SECTION_TITLE_SX = {
  display: 'flex',
  px: 6,
  flexShrink: 0,
  height: '46px',
  alignItems: 'center',
  borderTop: '1px solid',
  borderColor: 'divider'
}

const TABLE_CONTAINER_SX = {
  borderTop: '1px solid',
  borderBottom: '1px solid',
  borderColor: 'divider',
  overflow: 'hidden',
  flexShrink: 0
}

const clampBoxSx = {
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  textOverflow: 'ellipsis'
}

export default function WebChatSection({
  customerInfo,
  customerInfoLoading,
  customerExtraInfoSelected,
  consultationHistoryLoading,
  consultationHistory,
  chatRoomId,
  onDetailClick
}) {
  const loadingVal = customerInfoLoading ? '...' : ''
  const isEmpty = !consultationHistory?.length || !chatRoomId
  const colCount = CONSULTATION_HISTORY_COLUMNS.length

  return (
    <>
      <Box sx={{ py: '10px', flexShrink: 0 }}>
        <BaseInfoItem label='이름' value='customerName' readOnly displayValue={loadingVal || customerInfo?.CUST_NM} />
        <BaseInfoItem label='전화번호' value='customerPhone' readOnly displayValue={loadingVal || customerInfo?.MPNO} />
        <Box sx={{ py: '10px' }}>
          <BaseInfoItem
            label='부가 정보'
            alignItems='start'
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
        <BaseInfoItem label='관리 점포' value='manageStore' readOnly displayValue={customerInfo?.MG_ORG_NM} />
        <BaseInfoItem label='전담 직원' value='assignedAgent' readOnly displayValue={customerInfo?.MG_HUSR_NM} />
      </Box>
      <Box sx={{ px: 6, pt: '10px', pb: 5, display: 'flex', flexDirection: 'column', gap: 1, flexShrink: 0 }}>
        <Typography variant='InputLabel' color='text.subtitle'>
          고객 약속 사항
        </Typography>
        <CustomTextField
          fullWidth
          name='customerNote'
          multiline
          rows={4}
          value={customerInfo?.CP_PROC_CNTT ?? ''}
          InputProps={{ readOnly: true }}
        />
      </Box>

      <Box sx={SECTION_TITLE_SX}>
        <Typography variant='h6'>상담 내역</Typography>
      </Box>
      <TableContainer sx={TABLE_CONTAINER_SX}>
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
                <TableCell key={col.label} sx={TABLE_HEAD_CELL_SX}>
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {consultationHistoryLoading ? (
              <TableEmptyState
                colSpan={colCount}
                loading
                loadingMessage='상담 내역 조회 중...'
                emptyMessage=''
                height={308}
              />
            ) : isEmpty ? (
              <TableEmptyState
                colSpan={colCount}
                loading={false}
                emptyMessage='상담 내역이 없습니다.'
                height={308}
                showEmptyIcon
              />
            ) : (
              consultationHistory.map(row => (
                <TableRow key={row.id}>
                  <TableCell sx={{ ...TABLE_BODY_CELL_SX, px: 0 }}>
                    <Box sx={clampBoxSx}>
                      <Box component='span' sx={{ display: 'block' }}>
                        {row.date}
                      </Box>
                      <Box component='span' sx={{ display: 'block', color: 'text.secondary' }}>
                        {row.time}
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell sx={TABLE_BODY_CELL_SX}>
                    <Box sx={clampBoxSx}>{row.store}</Box>
                  </TableCell>
                  <TableCell sx={TABLE_BODY_CELL_SX}>
                    <Box sx={clampBoxSx}>{row.agent}</Box>
                  </TableCell>
                  <TableCell sx={TABLE_BODY_CELL_SX}>
                    <Box sx={clampBoxSx}>{row.title}</Box>
                  </TableCell>
                  <TableCell sx={TABLE_BODY_CELL_SX}>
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
                  <TableCell sx={TABLE_BODY_CELL_SX}>
                    <Chip
                      size='small'
                      variant='outlined'
                      color='primary'
                      clickable
                      onClick={() => onDetailClick(row.id)}
                      sx={{ maxWidth: 44, cursor: 'pointer' }}
                      label='보기'
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  )
}
