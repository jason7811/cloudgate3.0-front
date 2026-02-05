'use client'

import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import FormControlLabel from '@mui/material/FormControlLabel'
import RadioGroup from '@mui/material/RadioGroup'
import Radio from '@mui/material/Radio'
import NoContentCard from '@/components/cards/NoContentCard/NoContentCard'
import AgentListRow from './AgentListRow'
import api from '@/api/deskApi'
import CustomTextField from '@/@core/components/mui/TextField'

/** API 응답 → 목록 아이템 정규화 (workingStatus.desc, name, id) */
const normalizeAgent = item => {
  if (!item || typeof item !== 'object') return null
  const workingStatus = item.workingStatus?.desc ?? item.working_status?.desc ?? '-'
  return {
    id: item.id,
    agentId: item.id,
    name: item.name ?? item.loginId ?? '-',
    workingStatus
  }
}

const MEMO_MAX_LENGTH = 1000

const defaultValues = { agentId: '', memo: '' }

const TransferCounselDialog = ({ isOpen, onClose, brandId, chatRoomId, agentId, onTransferSuccess }) => {
  const [agentList, setAgentList] = useState([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { control, handleSubmit, reset } = useForm({ defaultValues })

  useEffect(() => {
    if (!isOpen || !brandId) {
      setAgentList([])
      return
    }
    const controller = new AbortController()
    setLoading(true)
    api
      .chatRoomTab()
      .getAgentsByBrand({
        brandId,
        sendData: {
          searchType: 'CHAT',
          exceptAgentIds: agentId,
          statuses: 'ENABLE'
        }
      })
      .then(res => {
        if (controller.signal.aborted) return
        const raw = res?.data?.data ?? res?.data?.content ?? res?.data ?? []
        const list = Array.isArray(raw) ? raw.map(normalizeAgent).filter(Boolean) : []
        setAgentList(list)
      })
      .catch(() => {
        if (!controller.signal.aborted) setAgentList([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [isOpen, brandId])

  const onSubmit = async data => {
    if (chatRoomId == null || agentId == null) return
    setSubmitting(true)
    try {
      await api.chatRoomTab().postTakeOverRoom({
        sendData: {
          agentId: Number(agentId),
          brandCounselTypeId: null,
          chatRoomId: Number(chatRoomId),
          nextAgentId: Number(data.agentId),
          takeOverMemo: (data.memo ?? '').trim() || ''
        }
      })
      reset(defaultValues)
      onClose()
      onTransferSuccess?.(chatRoomId)
    } catch (err) {
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = () => {
    reset(defaultValues)
    onClose()
  }

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      maxWidth='sm'
      fullWidth
      PaperProps={{ sx: { width: 520, maxWidth: 520 } }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 6, paddingBottom: 0 }}>
        <Typography variant='h5'>상담 이관</Typography>
        <IconButton size='small' onClick={handleClose}>
          <i className='tabler-x' style={{ fontSize: '24px', color: 'var(--mui-palette-secondary-main)' }} />
        </IconButton>
      </Box>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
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
                    상담사 목록을 불러오는 중…
                  </Typography>
                </Box>
              )}
              {!loading && agentList.length > 0 && (
                <Controller
                  name='agentId'
                  control={control}
                  rules={{ required: '상담사를 선택해주세요.' }}
                  render={({ field }) => (
                    <Box sx={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
                      <RadioGroup
                        value={field.value}
                        onChange={(e, val) => field.onChange(val)}
                        onBlur={field.onBlur}
                        sx={{ width: '100%' }}
                      >
                        {agentList.map(agent => (
                          <FormControlLabel
                            key={agent.id}
                            value={String(agent.id)}
                            control={<Radio />}
                            label={<AgentListRow agent={agent} variant='transfer' />}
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
              {!loading && agentList.length === 0 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                  <NoContentCard icon='tabler-mood-empty' message='이관 가능한 상담사가 없습니다.' shadow={false} />
                </Box>
              )}
            </Box>
            <Box sx={{ width: '100%', height: '179px', display: 'flex', flexDirection: 'column', mt: '8px' }}>
              <Controller
                name='memo'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    labelText='이관 메모'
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
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4, mt: 6 }}>
            <Button type='button' variant='tonal' color='secondary' onClick={handleClose} sx={{ width: '100%' }}>
              취소
            </Button>
            <Button type='submit' variant='contained' color='primary' sx={{ width: '100%' }} disabled={submitting}>
              {submitting ? '이관 중…' : '이관하기'}
            </Button>
          </Box>
        </DialogContent>
      </form>
    </Dialog>
  )
}

export default TransferCounselDialog
