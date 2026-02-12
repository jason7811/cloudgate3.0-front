import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'

export const WORKING_STATUS_COLOR_MAP = {
  상담중: 'success',
  상담준비: 'secondary',
  회의중: 'warning',
  식사중: 'warning',
  타업무: 'warning',
  휴식중: 'warning'
}

const STATUS_CHIP_SX = {
  width: '64px',
  height: '24px',
  p: 0,
  px: 1,
  py: 0.5,
  '& .MuiChip-label': {
    p: 0,
    fontSize: '13px',
    whiteSpace: 'nowrap'
  }
}

const COUNT_ITEM_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 2,
  p: '10px',
  pl: 0
}

/**
 * 담당자 배정 / 상담 이관 공통 상담사 행
 * @param {Object} agent - workingStatus, agentName 또는 name 필수. variant='assign'일 때 할당/상담중/후처리/완료/이관 수 선택
 * @param {'assign'|'transfer'} variant - 'assign': 칩+이름+통계, 'transfer': 칩+이름만
 */
const AgentListRow = ({ agent, variant = 'assign' }) => {
  const displayName = agent?.agentName ?? agent?.name ?? '-'
  const workingStatus = agent?.workingStatus ?? '-'
  const statusColor = WORKING_STATUS_COLOR_MAP[workingStatus] ?? 'default'
  const showCounts = variant === 'assign'

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: showCounts ? 'space-between' : undefined,
        gap: 2,
        height: '50px',
        width: '100%',
        minWidth: 0,
        ...(showCounts ? {} : { p: '10px' })
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0, minWidth: 0, p: '10px' }}>
        <Chip
          label={workingStatus}
          color={statusColor}
          variant='tonal'
          size='small'
          sx={STATUS_CHIP_SX}
        />
        <Typography
          variant='body2'
          color='text.primary'
          sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        >
          {displayName}
        </Typography>
      </Box>
      {showCounts && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flex: 1, minWidth: 0 }}>
          <Box sx={COUNT_ITEM_SX}>
            <Chip label='할당' color='secondary' variant='outlined' size='small' sx={{ width: 'fit-content' }} />
            <Typography variant='body2' color='text.primary'>
              {agent?.assignChatRoomCt ?? 0}
            </Typography>
          </Box>
          <Box sx={COUNT_ITEM_SX}>
            <Chip label='상담중' color='secondary' variant='outlined' size='small' sx={{ width: 'fit-content' }} />
            <Typography variant='body2' color='text.primary'>
              {agent?.activeChatRoomCt ?? 0}
            </Typography>
          </Box>
          <Box sx={COUNT_ITEM_SX}>
            <Chip label='후처리' color='secondary' variant='outlined' size='small' sx={{ width: 'fit-content' }} />
            <Typography variant='body2' color='text.primary'>
              {agent?.summaryWaitingChatRoomCt ?? 0}
            </Typography>
          </Box>
          <Box sx={COUNT_ITEM_SX}>
            <Chip label='완료' color='secondary' variant='outlined' size='small' sx={{ width: 'fit-content' }} />
            <Typography variant='body2' color='text.primary'>
              {agent?.completeChatRoomCt ?? 0}
            </Typography>
          </Box>
          <Box sx={COUNT_ITEM_SX}>
            <Chip label='이관' color='secondary' variant='outlined' size='small' sx={{ width: 'fit-content' }} />
            <Typography variant='body2' color='text.primary'>
              {agent?.takeOverRoomCt ?? 0}
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  )
}

export default AgentListRow
