'use client'

import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid2'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { ticketStatusList, priorityList, assigneeList, consultationTypeList } from './const'
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'

/**
 * 티켓 일괄 적용 다이얼로그 (UI 전용, API 미연동)
 * - ticketIds: 테이블 체크박스로 선택된 티켓 표시 ID 목록 (예: ['#HIMART_001', ...])
 */
export default function BulkApplyDialog({ open, onClose, ticketIds = [] }) {
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [assignee, setAssignee] = useState('')
  const [categoryMajor, setCategoryMajor] = useState('')
  const [categoryMiddle, setCategoryMiddle] = useState('')
  const [categoryMinor, setCategoryMinor] = useState('')
  const [tagInput, setTagInput] = useState('')

  const handleApply = () => {
    // API 미연동: 적용 시 다이얼로그만 닫기
    onClose?.()
  }

  const handleCancel = () => {
    onClose?.()
  }

  return (
    <Dialog
      maxWidth='sm' // 650px
      fullWidth
      open={open}
      onClose={handleCancel}
    >
      <CustomDialogTitle title='티켓 일괄 적용' />
      <DialogContent>
        <Grid container spacing={4}>
          {/* 티켓 ID (체크된 목록 칩) */}
          <Grid size={12}>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
              티켓 ID
            </Typography>
            <Box
              sx={{
                height: 100,
                overflow: 'auto',
                p: 1.5,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                display: 'flex',
                flexWrap: 'wrap',
                alignContent: 'flex-start',
                gap: 0.75
              }}
            >
              {ticketIds.length === 0 ? (
                <Typography variant='body2' color='text.secondary'>
                  선택된 티켓이 없습니다.
                </Typography>
              ) : (
                ticketIds.map((id, idx) => (
                  <Chip key={idx} label={id} size='small' variant='outlined' sx={{ bgcolor: 'action.hover' }} />
                ))
              )}
            </Box>
          </Grid>
          <Grid size={6}>11111</Grid>
          <Grid size={6}>22222</Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
        <Button variant='tonal' color='secondary' onClick={handleCancel}>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={handleApply}>
          적용
        </Button>
      </DialogActions>
    </Dialog>
  )
}
