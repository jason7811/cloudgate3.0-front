import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import FormControlLabel from '@mui/material/FormControlLabel'
import RadioGroup from '@mui/material/RadioGroup'
import Radio from '@mui/material/Radio'
import CustomTextField from '@/@core/components/mui/TextField'
import NoContentCard from '@/components/cards/NoContentCard/NoContentCard'
import AgentListRow from './AgentListRow'
import { normalizeAgent } from '../../shared'
import api from '@/api/deskApi'

const MEMO_MAX_LENGTH = 1000

const defaultValues = {
  agentId: '',
  memo: ''
}

const AssignAgentDialog = ({
  open,
  onClose,
  agentList = [],
  loading = false,
  chatRoomId,
  currentAgentId,
  onSuccess
}) => {
  const [submitLoading, setSubmitLoading] = useState(false)
  const { control, handleSubmit, reset } = useForm({
    defaultValues
  })
  const list = Array.isArray(agentList) ? agentList.map(normalizeAgent) : []

  const onSubmit = async data => {
    if (chatRoomId == null || currentAgentId == null) return
    const nextAgentId = data.agentId != null ? Number(data.agentId) : null
    if (!nextAgentId) return
    setSubmitLoading(true)
    try {
      await api.chatRoomTab().postAssignAgent({
        sendData: {
          agentId: Number(currentAgentId),
          chatRoomId: Number(chatRoomId),
          nextAgentId,
          takeOverMemo: String(data.memo ?? '').trim()
        }
      })
      const takeOverMemo = String(data.memo ?? '').trim()
      const assignedAgent = list.find(a => String(a.agentId) === String(data.agentId) || String(a.id) === String(data.agentId))
      const afterAgent = assignedAgent ? { id: assignedAgent.agentId ?? assignedAgent.id, name: assignedAgent.name } : null
      reset(defaultValues)
      onClose()
      onSuccess?.(chatRoomId, afterAgent, takeOverMemo)
      // 룸 상세 재조회는 소켓(CHAT_ROOM_STATUS_UPDATE) 수신 시 onCurrentRoomStatusUpdate로만 수행 (중복 요청 방지)
    } catch (err) {
      console.error('담당자 배정 실패:', err)
    } finally {
      setSubmitLoading(false)
    }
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
                            label={<AgentListRow agent={agent} variant='assign' />}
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
            <Button
              type='button'
              variant='tonal'
              color='secondary'
              onClick={handleClose}
              sx={{ width: '100%' }}
              disabled={submitLoading}
            >
              취소
            </Button>
            <Button type='submit' variant='contained' color='primary' sx={{ width: '100%' }} disabled={submitLoading}>
              {submitLoading ? '배정 중…' : '배정하기'}
            </Button>
          </Box>
        </DialogContent>
      </form>
    </Dialog>
  )
}

export default AssignAgentDialog
