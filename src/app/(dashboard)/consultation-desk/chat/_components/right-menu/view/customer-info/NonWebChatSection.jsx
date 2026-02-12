import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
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
import { TABLE_BODY_CELL_SX, TABLE_HEAD_CELL_SX, TICKET_HISTORY_COLUMNS, TICKET_RATIO_SUM } from './constants'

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

export default function NonWebChatSection({
  formData,
  setFormData,
  roomDetail,
  chatRoomId,
  saveLoading,
  hasFormChanges,
  onSave,
  ticketListLoading,
  ticketList
}) {
  const isEmpty = !ticketList?.length || !chatRoomId
  const colCount = TICKET_HISTORY_COLUMNS.length

  return (
    <>
      <BaseInfoItem
        label='이름'
        readOnly={!chatRoomId}
        value='customerName'
        placeholder='이름 입력'
        displayValue={formData.customerName}
        onChange={e => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
      />
      <BaseInfoItem
        label='전화번호'
        readOnly={!chatRoomId}
        value='customerPhone'
        placeholder='- 없이 번호만 입력하세요.'
        displayValue={formData.customerPhone}
        onChange={e => setFormData(prev => ({ ...prev, customerPhone: e.target.value }))}
      />
      <BaseInfoItem
        label='이메일'
        readOnly={!chatRoomId}
        value='email'
        placeholder='예) example@twc.co.kr'
        displayValue={formData.email}
        onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
      />
      <BaseInfoItem
        label='유저키'
        value='userKey'
        placeholder='자동 생성'
        displayValue={roomDetail?.customer?.userKey ?? ''}
        readOnly
      />
      <Box sx={{ px: 6, pt: '10px', pb: 5, display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Typography variant='InputLabel' color='text.subtitle'>
            고객 정보용 내부 메모
          </Typography>
          <CustomTextField
            fullWidth
            name='customerNote'
            multiline
            rows={4}
            value={formData.customerNote}
            onChange={e => setFormData(prev => ({ ...prev, customerNote: e.target.value }))}
            InputProps={{ readOnly: !chatRoomId }}
          />
        </Box>
        <Button
          variant='contained'
          color='primary'
          sx={{ alignSelf: 'flex-end' }}
          disabled={saveLoading || !chatRoomId || !hasFormChanges}
          onClick={onSave}
        >
          저장
        </Button>
      </Box>

      <Box sx={SECTION_TITLE_SX}>
        <Typography variant='h6'>티켓 내역</Typography>
      </Box>
      <TableContainer sx={TABLE_CONTAINER_SX}>
        <Table size='small' sx={{ width: '100%', tableLayout: 'fixed' }}>
          <colgroup>
            {TICKET_HISTORY_COLUMNS.map(col => (
              <col
                key={col.label}
                style={{
                  minWidth: `${col.minWidth}px`,
                  width: `${(col.ratio / TICKET_RATIO_SUM) * 100}%`
                }}
              />
            ))}
          </colgroup>
          <TableHead>
            <TableRow>
              {TICKET_HISTORY_COLUMNS.map(col => (
                <TableCell key={col.label} sx={TABLE_HEAD_CELL_SX}>
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {ticketListLoading ? (
              <TableEmptyState
                colSpan={colCount}
                loading
                loadingMessage='티켓 내역 조회 중...'
                emptyMessage=''
                height={200}
              />
            ) : isEmpty ? (
              <TableEmptyState
                colSpan={colCount}
                loading={false}
                emptyMessage='티켓 내역이 없습니다.'
                height={308}
                showEmptyIcon
              />
            ) : (
              ticketList.map(row => (
                <TableRow key={row.id}>
                  <TableCell sx={TABLE_BODY_CELL_SX}>{row.dispId ?? '-'}</TableCell>
                  <TableCell sx={TABLE_BODY_CELL_SX}>
                    <Box sx={clampBoxSx}>{row.subject ?? '-'}</Box>
                  </TableCell>
                  <TableCell sx={TABLE_BODY_CELL_SX}>{row.status ?? '-'}</TableCell>
                  <TableCell sx={TABLE_BODY_CELL_SX}>{row.ticketIncomingChannel ?? '-'}</TableCell>
                  <TableCell sx={TABLE_BODY_CELL_SX}>
                    <Box sx={clampBoxSx}>
                      {row.createDate
                        ? (() => {
                            const formatted = row.createDate.replace(/:\d{2}$/, '')
                            const [datePart = '', timePart = ''] = formatted.split(' ')
                            return (
                              <>
                                <Box component='span' sx={{ display: 'block' }}>
                                  {datePart || '-'}
                                </Box>
                                {timePart ? (
                                  <Box component='span' sx={{ display: 'block', color: 'text.secondary' }}>
                                    {timePart}
                                  </Box>
                                ) : null}
                              </>
                            )
                          })()
                        : '-'}
                    </Box>
                  </TableCell>
                  <TableCell sx={TABLE_BODY_CELL_SX}>{row.agentName ?? '-'}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  )
}
