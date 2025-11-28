'use client'

import { useState, useEffect } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import Switch from '@mui/material/Switch'
import FormGroup from '@mui/material/FormGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import CustomDialogTitle from '@/components/BaseDialog/CustomDialogTitle'
import CustomTextField from '@core/components/mui/TextField'
import AlertTwc from '@components/AlertTwc/AlertTwc'

const EditNoticeDialog = ({ open, onClose, data }) => {
  const [formData, setFormData] = useState({
    category: '공지',
    title: '',
    content: '',
    isPinned: false,
    isExposed: false
  })
  const [alertOpen, setAlertOpen] = useState(false)

  // 데이터가 변경되면 폼 데이터 업데이트
  useEffect(() => {
    if (data) {
      setFormData({
        category: data.category || '공지',
        title: data.title || '',
        content: data.content || '',
        isPinned: data.isPinned || false,
        isExposed: data.isExposed || false
      })
    }
  }, [data])

  const handleChange = field => event => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleClose = () => {
    onClose()
  }

  const handleSave = () => {
    // 저장 로직 (추후 구현)
    console.log('저장할 데이터:', formData)
    // 알림 표시 (다이얼로그는 닫지 않음)
    setAlertOpen(true)
  }

  const handleAlertClose = buttonName => {
    setAlertOpen(false)
    // 확인 버튼을 누르면 다이얼로그도 닫기
    if (buttonName === 'ok') {
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth='sm'>
      <CustomDialogTitle title='상담 공지사항 수정' subtitle='상담 공지사항을 수정합니다.' />
      <DialogContent sx={{ px: 11 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Box sx={{ display: 'flex', gap: 8 }}>
            {/* 분류 */}
            <CustomTextField
              select
              fullWidth
              labelText='분류'
              value={formData.category}
              onChange={handleChange('category')}
            >
              <MenuItem value='공지'>공지</MenuItem>
              <MenuItem value='이벤트'>이벤트</MenuItem>
              <MenuItem value='기타'>기타</MenuItem>
            </CustomTextField>
            <FormGroup sx={{ alignSelf: 'flex-end' }}>
              <FormControlLabel
                control={<Switch checked={formData.isPinned} onChange={handleChange('isPinned')} />}
                label='상단고정'
                sx={{ whiteSpace: 'nowrap', marginRight: 0 }}
              />
            </FormGroup>
          </Box>

          {/* 제목 */}
          <CustomTextField
            fullWidth
            labelText='제목'
            required
            maxLength={50}
            value={formData.title}
            onChange={handleChange('title')}
            placeholder='제목을 입력하세요.'
          />

          {/* 내용 */}
          <CustomTextField
            fullWidth
            multiline
            required
            minRows={4}
            labelText='내용'
            value={formData.content}
            onChange={handleChange('content')}
            placeholder='내용을 입력하세요.'
          />

          {/* 공지사항에 노출 */}
          <FormGroup>
            <FormControlLabel
              control={<Switch checked={formData.isExposed} onChange={handleChange('isExposed')} />}
              label='시스템 공지사항에 노출'
            />
          </FormGroup>
        </Box>
      </DialogContent>
      <DialogActions sx={{ pb: 11, flexDirection: 'row', justifyContent: 'center' }}>
        <Button variant='tonal' color='secondary' onClick={handleClose}>
          취소
        </Button>
        <Button variant='contained' onClick={handleSave}>
          저장
        </Button>
      </DialogActions>
      <AlertTwc message='상담 공지사항이 수정되었습니다.' isOpen={alertOpen} callbackAlertEvent={handleAlertClose} />
    </Dialog>
  )
}

export default EditNoticeDialog
