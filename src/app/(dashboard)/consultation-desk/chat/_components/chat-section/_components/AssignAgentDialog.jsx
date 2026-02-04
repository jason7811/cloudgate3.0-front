import { useForm, Controller } from 'react-hook-form'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import FormControlLabel from '@mui/material/FormControlLabel'
import RadioGroup from '@mui/material/RadioGroup'
import Radio from '@mui/material/Radio'
import CustomTextField from '@/@core/components/mui/TextField'
import Chip from '@mui/material/Chip'
import Badge from '@mui/material/Badge'
import NoContentCard from '@/components/cards/NoContentCard/NoContentCard'

const MEMO_MAX_LENGTH = 1000

const WORKING_STATUS_COLOR_MAP = {
  상담중: 'success',
  상담준비: 'secondary',
  회의중: 'warning',
  식사중: 'warning',
  타업무: 'warning',
  휴식중: 'warning'
}

//* 담당자 배정 Dialog
const AgentCard = ({ agent }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        height: '50px',
        width: '100%',
        minWidth: 0
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0, minWidth: 0, p: '10px' }}>
        <Chip
          label={agent.workingStatus}
          color={WORKING_STATUS_COLOR_MAP[agent.workingStatus]}
          variant='tonal'
          size='small'
          sx={{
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
          }}
        />
        <Typography
          variant='body2'
          color='text.primary'
          sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        >
          {agent.agentName}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, p: '10px', pl: 0 }}>
          <Chip label='할당' color='secondary' variant='outlined' size='small' sx={{ width: 'fit-content' }} />
          <Typography variant='body2' color='text.primary'>
            {agent.assignChatRoomCt}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, p: '10px', pl: 0 }}>
          <Chip label='상담중' color='secondary' variant='outlined' size='small' sx={{ width: 'fit-content' }} />
          <Typography variant='body2' color='text.primary'>
            {agent.activeChatRoomCt}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, p: '10px', pl: 0 }}>
          <Chip label='후처리' color='secondary' variant='outlined' size='small' sx={{ width: 'fit-content' }} />
          <Typography variant='body2' color='text.primary'>
            {agent.summaryWaitingChatRoomCt}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, p: '10px', pl: 0 }}>
          <Chip label='완료' color='secondary' variant='outlined' size='small' sx={{ width: 'fit-content' }} />
          <Typography variant='body2' color='text.primary'>
            {agent.completeChatRoomCt}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, p: '10px', pl: 0 }}>
          <Chip label='이관' color='secondary' variant='outlined' size='small' sx={{ width: 'fit-content' }} />
          <Typography variant='body2' color='text.primary'>
            {agent.takeOverRoomCt}
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}

const defaultValues = {
  agentId: '',
  memo: ''
}

/** API 응답이 snake_case일 수 있어 camelCase로 통일 */
const normalizeAgent = agent => {
  if (!agent || typeof agent !== 'object') return agent
  return {
    agentId: agent.agentId ?? agent.agent_id,
    agentName: agent.agentName ?? agent.agent_name,
    workingStatus: agent.workingStatus ?? agent.working_status ?? '-',
    assignChatRoomCt: agent.assignChatRoomCt ?? agent.assign_chat_room_ct ?? 0,
    activeChatRoomCt: agent.activeChatRoomCt ?? agent.active_chat_room_ct ?? 0,
    summaryWaitingChatRoomCt: agent.summaryWaitingChatRoomCt ?? agent.summary_waiting_chat_room_ct ?? 0,
    completeChatRoomCt: agent.completeChatRoomCt ?? agent.complete_chat_room_ct ?? 0,
    takeOverRoomCt: agent.takeOverRoomCt ?? agent.take_over_room_ct ?? 0
  }
}

const AssignAgentDialog = ({ open, onClose, agentList = [], loading = false }) => {
  const { control, handleSubmit, reset } = useForm({
    defaultValues
  })
  const list = Array.isArray(agentList) ? agentList.map(normalizeAgent) : []

  const onSubmit = data => {
    // TODO: 상담사 배정 API 연동
    console.log(data)
    reset(defaultValues)
    onClose()
  }

  const handleClose = () => {
    reset(defaultValues)
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='rg' fullWidth>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 6, paddingBottom: 0 }}>
        <Typography variant='h5'>담당자 배정</Typography>
        <IconButton size='small' onClick={handleClose}>
          <i className='tabler-x' style={{ fontSize: '24px', color: 'secondary.main' }} />
        </IconButton>
      </Box>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
              <Typography variant='mini' color='text.subtitle'>
                데이터 기준: 당일 00:00 ~ 24:00
              </Typography>
            </Box>
            <Box
              sx={{
                borderTop: 1,
                borderBottom: 1,
                borderColor: 'divider',
                width: '100%',
                minWidth: 0,
                height: '320px',
                overflowY: 'auto',
                overflowX: 'hidden'
              }}
            >
              {loading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', py: 4 }}>
                  <Typography variant='body2' color='text.secondary'>
                    담당자 목록을 불러오는 중…
                  </Typography>
                </Box>
              )}
              {!loading && list.length > 0 && (
                <Controller
                  name='agentId'
                  control={control}
                  rules={{ required: '담당자를 선택해주세요.' }}
                  render={({ field }) => (
                    <Box sx={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
                      <RadioGroup
                        value={field.value}
                        onChange={(e, val) => field.onChange(val)}
                        onBlur={field.onBlur}
                        sx={{ width: '100%' }}
                      >
                        {list.map(agent => (
                          <FormControlLabel
                            value={String(agent.agentId)}
                            control={<Radio />}
                            label={<AgentCard agent={agent} />}
                            key={agent.agentId}
                            sx={{
                              pl: '15px',
                              margin: 0,
                              width: '100%',
                              borderBottom: '1px solid',
                              borderColor: 'divider',
                              '&:last-child': { borderBottom: 'none' },
                              '& .MuiFormControlLabel-label': { width: '100%', flex: 1, minWidth: 0 }
                            }}
                          />
                        ))}
                      </RadioGroup>
                    </Box>
                  )}
                />
              )}
              {!loading && list.length === 0 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                  <NoContentCard
                    icon='tabler-mood-empty'
                    message='담당자로 지정 가능한 상담사가 없습니다.'
                    shadow={false}
                  />
                </Box>
              )}
            </Box>
            <Box sx={{ width: '100%', height: '179px', display: 'flex', flexDirection: 'column' }}>
              <Controller
                name='memo'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    labelText='담당자 배정 메모'
                    placeholder='내용을 입력하세요.'
                    multiline
                    maxRows={4}
                    fullWidth
                    value={field.value ?? ''}
                    onChange={e => {
                      const v = e.target.value
                      field.onChange(v.length > MEMO_MAX_LENGTH ? v.slice(0, MEMO_MAX_LENGTH) : v)
                    }}
                    maxLength={MEMO_MAX_LENGTH}
                    inputProps={{ maxLength: MEMO_MAX_LENGTH }}
                    sx={{
                      flex: 1,
                      minHeight: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      '& .MuiInputBase-root': {
                        flex: 1,
                        minHeight: 0,
                        alignItems: 'stretch'
                      },
                      '& textarea.MuiInputBase-input': {
                        height: '100% !important',
                        minHeight: '100% !important'
                      }
                    }}
                  />
                )}
              />
            </Box>
          </Grid>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4, mt: 6 }}>
            <Button type='button' variant='tonal' color='secondary' onClick={handleClose} sx={{ width: '100%' }}>
              취소
            </Button>
            <Button type='submit' variant='contained' color='primary' sx={{ width: '100%' }}>
              배정하기
            </Button>
          </Box>
        </DialogContent>
      </form>
    </Dialog>
  )
}

export default AssignAgentDialog
