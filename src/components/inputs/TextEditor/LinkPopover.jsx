'use client'

import { useState, useEffect } from 'react'

import Popover from '@mui/material/Popover'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import CustomTextField from '@core/components/mui/TextField'

const LinkPopover = ({ open, anchorEl, onClose, editor, initialUrl = '' }) => {
  const [url, setUrl] = useState('')

  useEffect(() => {
    if (open) {
      const currentUrl = initialUrl || editor?.getAttributes('link').href || ''

      setUrl(currentUrl)
    }
  }, [open, initialUrl, editor])

  const handleClose = () => {
    setUrl('')
    onClose()
  }

  const handleConfirm = () => {
    if (!editor) return

    const trimmedUrl = url.trim()

    if (!trimmedUrl) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      handleClose()

      return
    }

    try {
      const finalUrl = trimmedUrl.includes('://') ? trimmedUrl : `https://${trimmedUrl}`

      editor.chain().focus().extendMarkRange('link').setLink({ href: finalUrl }).run()
      handleClose()
    } catch (e) {
      alert('유효하지 않은 URL입니다.')
    }
  }

  const handleKeyDown = e => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleConfirm()
    } else if (e.key === 'Escape') {
      handleClose()
    }
  }

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={handleClose}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'left'
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'left'
      }}
      PaperProps={{
        sx: {
          p: 3,
          minWidth: 320,
          mt: 1
        }
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Typography variant='h6' sx={{ fontWeight: 600 }}>
          링크 추가
        </Typography>
        <CustomTextField
          fullWidth
          labelText='URL'
          value={url}
          onChange={e => setUrl(e.target.value)}
          placeholder='https://example.com'
          autoFocus
          onKeyDown={handleKeyDown}
          size='small'
        />
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant='tonal' color='secondary' onClick={handleClose} size='small'>
            취소
          </Button>
          <Button variant='contained' onClick={handleConfirm} size='small'>
            확인
          </Button>
        </Box>
      </Box>
    </Popover>
  )
}

export default LinkPopover
