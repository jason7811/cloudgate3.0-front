'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import Switch from '@mui/material/Switch'
import FormGroup from '@mui/material/FormGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import { EditorContent } from '@tiptap/react'

import CustomDialogTitle from '@/components/BaseDialog/CustomDialogTitle'
import CustomTextField from '@core/components/mui/TextField'
import AlertTwc from '@components/AlertTwc/AlertTwc'

import {
  NoticeEditorToolbar,
  ImageUploadPopover,
  LinkPopover,
  useNoticeEditor,
  editorContainerStyles,
  editorToolbarStyles,
  editorContentStyles
} from '@/components/TextEditor'

const CATEGORY_OPTIONS = ['공지', '이벤트', '기타']

const EditNoticeDialog = ({ open, onClose, data }) => {
  const [formData, setFormData] = useState({
    category: '공지',
    title: '',
    content: '',
    isPinned: false,
    isExposed: false
  })
  const [alertOpen, setAlertOpen] = useState(false)
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false)
  const imageUploadRef = useRef(null)
  const linkButtonRef = useRef(null)

  // 에디터 훅 사용
  const { editor } = useNoticeEditor(formData.content, html => {
    setFormData(prev => ({ ...prev, content: html }))
  })

  // 데이터 초기화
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

  // 이미지 업로드 핸들러
  const handleOpenImagePopover = () => imageUploadRef.current?.openFileDialog()
  const handleInsertImage = useCallback(
    imageSrc => {
      if (imageSrc && editor) {
        editor.chain().focus().setImage({ src: imageSrc }).run()
      }
    },
    [editor]
  )

  // 링크 토글 핸들러
  const handleToggleLink = useCallback(() => {
    if (!editor) return

    if (editor.isActive('link')) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
    } else {
      setLinkPopoverOpen(true)
    }
  }, [editor])

  // 폼 핸들러
  const handleChange = field => event => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // 에디터 클릭 핸들러
  const handleEditorMouseDown = useCallback(
    event => {
      if (!editor) return
      const isInsideEditor = event.target.closest('.ProseMirror')
      if (!isInsideEditor) {
        event.preventDefault()
        editor.chain().focus('end').run()
      }
    },
    [editor]
  )

  // 저장/닫기 핸들러
  const handleSave = () => {
    console.log('저장할 데이터:', formData)
    setAlertOpen(true)
  }

  const handleAlertClose = buttonName => {
    setAlertOpen(false)
    if (buttonName === 'ok') onClose()
  }

  if (!editor) return null

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='sm'>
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
              {CATEGORY_OPTIONS.map(option => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </CustomTextField>
            <FormGroup sx={{ alignSelf: 'flex-end' }}>
              <FormControlLabel
                control={<Switch checked={formData.isPinned} onChange={handleChange('isPinned')} />}
                label='상단고정'
                sx={{ whiteSpace: 'nowrap', marginRight: 0, marginBottom: 0.5 }}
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
          <Box>
            <Typography variant='body1' sx={{ mb: 1, fontWeight: 500 }}>
              내용 <span style={{ color: 'var(--mui-palette-error-main)' }}>*</span>
            </Typography>
            <Box sx={editorContainerStyles}>
              <Box sx={editorToolbarStyles}>
                <NoticeEditorToolbar
                  editor={editor}
                  onImageClick={handleOpenImagePopover}
                  onLinkClick={handleToggleLink}
                  linkButtonRef={linkButtonRef}
                />
                <Divider sx={{ mx: 4 }} />
              </Box>
              <Box sx={editorContentStyles} onMouseDown={handleEditorMouseDown}>
                <EditorContent editor={editor} />
              </Box>
            </Box>
          </Box>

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
        <Button variant='tonal' color='secondary' onClick={onClose}>
          취소
        </Button>
        <Button variant='contained' onClick={handleSave}>
          저장
        </Button>
      </DialogActions>
      <AlertTwc message='상담 공지사항이 수정되었습니다.' isOpen={alertOpen} callbackAlertEvent={handleAlertClose} />
      <ImageUploadPopover ref={imageUploadRef} onInsert={handleInsertImage} />
      <LinkPopover
        open={linkPopoverOpen}
        anchorEl={linkButtonRef.current}
        onClose={() => setLinkPopoverOpen(false)}
        editor={editor}
      />
    </Dialog>
  )
}

export default EditNoticeDialog
