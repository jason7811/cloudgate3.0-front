'use client'
import { useState, useEffect } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import CustomTextField from '@core/components/mui/TextField'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import Button from '@mui/material/Button'
import DialogActions from '@mui/material/DialogActions'
import api from '@/api/deskApi'

const PersonalTemplateDialog = ({ open, onClose, templateId = null, initialContent = '', onSuccess }) => {
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)
  const isEditMode = !!templateId

  // 다이얼로그가 열릴 때 초기값 설정
  useEffect(() => {
    if (open) {
      setContent(initialContent)
    } else {
      // 다이얼로그가 닫힐 때 초기화
      setContent('')
    }
  }, [open, initialContent])

  const handleContentChange = e => {
    setContent(e.target.value)
  }

  const handleSave = async () => {
    const trimmedContent = content?.trim()
    if (!trimmedContent) return

    setSaving(true)
    try {
      const res = await api.chatRoomTab().postSaveCustomTemplate({
        sendData: {
          templateId: isEditMode ? templateId : null,
          message: trimmedContent
        }
      })
      // API 응답에서 templateId 추출, 사용자가 입력한 message를 템플릿 데이터로 전달
      const responseData = res?.data?.data ?? res?.data ?? res
      const savedTemplateId = responseData?.templateId ?? responseData?.id ?? templateId
      onSuccess?.({
        templateId: savedTemplateId,
        message: trimmedContent
      })
      onClose()
    } catch (err) {
      console.error('템플릿 저장 실패:', err)
      // TODO: 에러 알림 표시
    } finally {
      setSaving(false)
    }
  }

  const handleClose = () => {
    if (!saving) {
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth PaperProps={{ sx: { width: '492px', maxWidth: '492px' } }}>
      <DialogTitle
        sx={{
          pt: '24px',
          textAlign: 'st',
          fontSize: '26px'
        }}
      >
        개인 템플릿 {isEditMode ? '수정' : '등록'}
      </DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column' }}>
        <CustomTextField
          fullWidth
          name='content'
          multiline
          rows={10.3}
          maxLength={500}
          value={content}
          onChange={handleContentChange}
          disabled={saving}
        />
        <TextCountLabel value={content?.length || 0} limit={500} />
      </DialogContent>
      <DialogActions sx={{ display: 'flex', gap: 1, px: 6, pb: 6 }}>
        <Button variant='tonal' color='secondary' onClick={handleClose} fullWidth disabled={saving}>
          취소
        </Button>
        <Button
          variant='contained'
          color='primary'
          onClick={handleSave}
          fullWidth
          disabled={saving || !content?.trim()}
        >
          {saving ? '저장 중...' : isEditMode ? '수정' : '등록'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default PersonalTemplateDialog
