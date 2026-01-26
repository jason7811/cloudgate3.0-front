'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'next/navigation'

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
import { EditorContent, useEditorState } from '@tiptap/react'

/* brand API Imports */
import api from '@/api/brandApi'

import { useAlert } from '@/components/dialog/AlertTwc'
import {
  useNoticeEditor,
  EditorToolbar,
  ImageUploadPopover,
  LinkPopover,
  editorContainerStyles,
  editorToolbarStyles,
  editorContentStyles
} from '@/components/inputs/TextEditor'

/* Core Components Imports */
import CustomTextField from '@core/components/mui/TextField'

/* Custom Components Imports */
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'

/* Constants */
import { CATEGORY_OPTIONS } from '@/app/(dashboard)/brand/brand-manager/_components/shared'

const NoticeDialog = ({ open, onClose, data, mode = 'edit' }) => {
  // useNoticeDialog 로직 통합
  const isCreateMode = mode === 'create'

  const [formData, setFormData] = useState({
    category: '공지',
    title: '',
    content: '',
    isPin: false,
    isExposed: true // 시스템 공지사항에 노출 기본값 on
  })

  // 확인 알림 (저장 전 확인)
  const confirmAlert = useAlert({
    title: isCreateMode ? '등록 확인' : '수정 확인',
    message: isCreateMode ? '공지사항을 등록하시겠습니까?' : '공지사항을 수정하시겠습니까?'
  })

  // 완료 알림 (저장 후 완료 메시지)
  const successAlert = useAlert({
    message: isCreateMode ? '상담 공지사항이 등록되었습니다.' : '상담 공지사항이 수정되었습니다.'
  })

  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false)
  const imageUploadRef = useRef(null)
  const linkButtonRef = useRef(null)

  // 에디터 훅 사용
  const { editor } = useNoticeEditor(formData.content, html => {
    setFormData(prev => ({ ...prev, content: html }))
  })

  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')

  // 데이터 초기화
  useEffect(() => {
    if (isCreateMode) {
      // 등록 모드: 빈 폼으로 초기화
      setFormData({
        id: '',
        category: '공지',
        title: '',
        content: '',
        isPin: false,
        isExposed: true // 시스템 공지사항에 노출 기본값 on
      })

      // 에디터도 초기화
      if (editor) {
        editor.commands.setContent('')
      }
    } else if (data) {
      // 수정 모드: 기존 데이터로 초기화
      setFormData({
        id: data.id,
        category: data.category || '공지',
        title: data.title || '',
        content: data.content || '',
        isPin: data.isPin || false,
        isExposed: data.isExposed || false
      })
    }
  }, [data, isCreateMode, editor])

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
      console.log('에디터 클릭 event ==>', event)
      if (!editor) return
      const isInsideEditor = event.target.closest('.ProseMirror')

      console.log('에디터 클릭 isInsideEditor ==>', isInsideEditor)

      if (!isInsideEditor) {
        event.preventDefault()
        editor.chain().focus('end').run()
      }
    },
    [editor]
  )

  // 저장/닫기 핸들러
  const handleSave = () => {
    // 확인 alert 먼저 표시 (초기화 시 설정한 메시지 사용)
    confirmAlert.showAlert(confirmAlert.alertMessage)
  }

  const handleConfirmAlertClose = buttonName => {
    confirmAlert.closeAlert()

    if (buttonName === 'ok') {
      // 실제 저장 로직
      // console.log('저장할 데이터:', formData)
      if (isCreateMode) {
        // 공지사항 신규 등록
        const Data = {
          brandId: brandId,
          sendData: {
            category: formData.category,
            title: formData.title,
            contents: formData.content,
            displayStatus: formData.isExposed,
            isPin: formData.isPin
          }
        }
        api
          .brandManagement()
          .createConsultationNotice(Data)
          .then(res => {
            try {
              if (res.data.code === 0) {
                // const payload = res?.data?.data ?? res?.data ?? res
                // 완료 알림 표시 (초기화 시 설정한 메시지 사용)
                successAlert.showAlert(successAlert.alertMessage)
              } else {
                // this.$alertMsg(data.message)
              }
            } catch (e) {
              console.log(e)
            }
          })
          .catch(err => {
            console.error('CounselNotice 항목 삭제 error ->', err)
          })
      } else {
        // 공지사항 수정

        const Data = {
          sendData: {
            id: formData.id,
            category: formData.category,
            title: formData.title,
            contents: formData.content,
            displayStatus: formData.isExposed,
            isPin: formData.isPin
          }
        }
        api
          .brandManagement()
          .updateConsultationNotice(Data)
          .then(res => {
            try {
              if (res.data.code === 0) {
                // this.$alertMsg('삭제 되었습니다.')
                // const payload = res?.data?.data ?? res?.data ?? res
                // 완료 알림 표시 (초기화 시 설정한 메시지 사용)
                successAlert.showAlert(successAlert.alertMessage)
              } else {
                // this.$alertMsg(data.message)
              }
            } catch (e) {
              console.log(e)
            }
          })
          .catch(err => {
            console.error('CounselNotice 항목 삭제 error ->', err)
          })
      }
    }
  }

  const handleAlertClose = buttonName => {
    successAlert.closeAlert()

    if (buttonName === 'ok') {
      // onClose는 컴포넌트에서 처리
      onClose(true) // ⭐ 등록/수정 성공 → 부모에 재조회 요청
    }
  }

  // 필수값 검증: 제목과 내용이 모두 채워져야 함
  // 에디터 내용이 비어있는지 확인 (빈 태그나 공백만 있는 경우 제외)
  const editorText = useEditorState({
    editor,
    selector: ctx => {
      if (!ctx.editor) return ''

      try {
        return ctx.editor.getText().trim()
      } catch {
        return ''
      }
    }
  })

  const isFormValid = formData.title.trim() !== '' && (editorText || '').trim() !== ''

  if (!editor) return null

  return (
    <Dialog
      open={open}
      onClose={(_, reason) => {
        // confirmAlert 또는 successAlert 열려 있으면 닫기 방지
        if (confirmAlert.alertOpen || successAlert.alertOpen) return
        onClose()
      }}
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
                control={<Switch checked={formData.isPin} onChange={handleChange('isPin')} />}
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
        title={confirmAlert.alertMessage?.title}
        message={confirmAlert.alertMessage?.message}
        isOpen={confirmAlert.alertOpen}
        useCancel={true}
        callbackAlertEvent={handleConfirmAlertClose}
      />
      <AlertTwc
        message={successAlert.alertMessage?.message}
        isOpen={successAlert.alertOpen}
        callbackAlertEvent={handleAlertClose}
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
