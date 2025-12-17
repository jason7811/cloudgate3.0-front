'use client'

/* MUI Imports */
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

/* Tiptap Imports */
import { EditorContent } from '@tiptap/react'

/* Core Components Imports */
import CustomTextField from '@core/components/mui/TextField'

/* Custom Components Imports */
import CustomDialogTitle from '@components/BaseDialog/CustomDialogTitle'
import AlertTwc from '@components/AlertTwc/AlertTwc'
import {
  EditorToolbar,
  ImageUploadPopover,
  LinkPopover,
  editorContainerStyles,
  editorToolbarStyles,
  editorContentStyles
} from '@components/TextEditor'

/* Hooks Imports */
import { useNoticeDialog } from '@features/brand/brand-manager/hooks'

const NoticeDialog = ({ open, onClose, data, mode = 'edit' }) => {
  const {
    isCreateMode,
    formData,
    alertOpen,
    confirmAlertOpen,
    linkPopoverOpen,
    setLinkPopoverOpen,
    imageUploadRef,
    linkButtonRef,
    editor,
    isFormValid,
    CATEGORY_OPTIONS,
    handleOpenImagePopover,
    handleInsertImage,
    handleToggleLink,
    handleChange,
    handleEditorMouseDown,
    handleSave,
    handleConfirmAlertClose,
    handleAlertClose
  } = useNoticeDialog({ open, data, mode })

  if (!editor) return null

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth='sm' // 650px
    >
      <CustomDialogTitle
        title={isCreateMode ? '상담 공지사항 등록' : '상담 공지사항 수정'}
        subtitle={isCreateMode ? '상담 공지사항을 등록합니다.' : '상담 공지사항을 수정합니다.'}
      />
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
                label='상단 고정'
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
            <Typography variant='body1Medium' color='text.primary' sx={{ mb: 1 }}>
              내용 <span style={{ color: 'var(--mui-palette-error-main)' }}>*</span>
            </Typography>
            <Box sx={editorContainerStyles}>
              <Box sx={editorToolbarStyles}>
                <EditorToolbar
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
        <Button variant='contained' onClick={handleSave} disabled={!isFormValid}>
          저장
        </Button>
      </DialogActions>
      <AlertTwc
        title={isCreateMode ? '등록 확인' : '수정 확인'}
        message={isCreateMode ? '공지사항을 등록하시겠습니까?' : '공지사항을 수정하시겠습니까?'}
        isOpen={confirmAlertOpen}
        useCancel={true}
        callbackAlertEvent={handleConfirmAlertClose}
      />
      <AlertTwc
        message={isCreateMode ? '상담 공지사항이 등록되었습니다.' : '상담 공지사항이 수정되었습니다.'}
        isOpen={alertOpen}
        callbackAlertEvent={buttonName => {
          handleAlertClose(buttonName)
          if (buttonName === 'ok') onClose()
        }}
      />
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

export default NoticeDialog
