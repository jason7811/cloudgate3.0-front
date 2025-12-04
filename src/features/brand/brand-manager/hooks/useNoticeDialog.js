import { useState, useEffect, useCallback, useRef } from 'react'
import { useEditorState } from '@tiptap/react'
import { useNoticeEditor } from '@components/TextEditor'
import { CATEGORY_OPTIONS } from '../lib/constants'

export const useNoticeDialog = ({ open, data, mode = 'edit' }) => {
  const isCreateMode = mode === 'create'
  const [formData, setFormData] = useState({
    category: '공지',
    title: '',
    content: '',
    isPinned: false,
    isExposed: true // 시스템 공지사항에 노출 기본값 on
  })
  const [alertOpen, setAlertOpen] = useState(false)
  const [confirmAlertOpen, setConfirmAlertOpen] = useState(false)
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false)
  const imageUploadRef = useRef(null)
  const linkButtonRef = useRef(null)

  // 에디터 훅 사용
  const { editor } = useNoticeEditor(formData.content, html => {
    setFormData(prev => ({ ...prev, content: html }))
  })

  // 데이터 초기화
  useEffect(() => {
    if (isCreateMode) {
      // 등록 모드: 빈 폼으로 초기화
      setFormData({
        category: '공지',
        title: '',
        content: '',
        isPinned: false,
        isExposed: true // 시스템 공지사항에 노출 기본값 on
      })
      // 에디터도 초기화
      if (editor) {
        editor.commands.setContent('')
      }
    } else if (data) {
      // 수정 모드: 기존 데이터로 초기화
      setFormData({
        category: data.category || '공지',
        title: data.title || '',
        content: data.content || '',
        isPinned: data.isPinned || false,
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
    // 확인 alert 먼저 표시
    setConfirmAlertOpen(true)
  }

  const handleConfirmAlertClose = buttonName => {
    setConfirmAlertOpen(false)
    if (buttonName === 'ok') {
      // 실제 저장 로직
      console.log('저장할 데이터:', formData)
      setAlertOpen(true)
    }
  }

  const handleAlertClose = buttonName => {
    setAlertOpen(false)
    if (buttonName === 'ok') {
      // onClose는 컴포넌트에서 처리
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

  return {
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
  }
}
