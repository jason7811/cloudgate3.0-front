'use client'
import { useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import CustomTextField from '@core/components/mui/TextField'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import Button from '@mui/material/Button'
import DialogActions from '@mui/material/DialogActions'

const PersonalTemplateDialog = ({ open, onClose }) => {
  const [content, setContent] = useState('')

  const handleContentChange = e => {
    setContent(e.target.value)
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth PaperProps={{ sx: { width: '492px', maxWidth: '492px' } }}>
      <DialogTitle
        sx={{
          pt: '24px',
          textAlign: 'st',
          fontSize: '26px'
        }}
      >
        개인 템플릿 등록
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
        />
        <TextCountLabel value={content?.length || 0} limit={500} />
      </DialogContent>
      <DialogActions sx={{ display: 'flex', gap: 1, px: 6, pb: 6 }}>
        <Button variant='tonal' color='secondary' onClick={onClose} fullWidth>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={onClose} fullWidth>
          등록
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default PersonalTemplateDialog
