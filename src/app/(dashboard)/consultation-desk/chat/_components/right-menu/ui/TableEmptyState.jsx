import Box from '@mui/material/Box'
import TableCell from '@mui/material/TableCell'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { TABLE_EMPTY_BOX_SX, TABLE_EMPTY_CELL_SX } from '../view/customer-info/constants'

/**
 * 테이블 로딩/빈 상태 한 셀 (colSpan)
 */
export default function TableEmptyState({
  colSpan,
  loading,
  loadingMessage,
  emptyMessage,
  height = 200,
  showEmptyIcon = false
}) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} sx={TABLE_EMPTY_CELL_SX(height)}>
        <Box sx={TABLE_EMPTY_BOX_SX(showEmptyIcon)}>
          {loading ? (
            loadingMessage
          ) : (
            <>
              {showEmptyIcon && <i className='tabler-mood-empty' style={{ fontSize: 24 }} />}
              <Typography variant='body2' color='text.secondary'>
                {emptyMessage}
              </Typography>
            </>
          )}
        </Box>
      </TableCell>
    </TableRow>
  )
}
