'use client'

import { useState, useCallback, useRef } from 'react'
import { EditorContent } from '@tiptap/react'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import { useTheme } from '@mui/material/styles'

import { useNoticeEditor } from './useEditor'
import EditorToolbar from './EditorToolbar'
import ImageUploadPopover from './ImageUploadPopover'
import LinkPopover from './LinkPopover'
import { editorContainerStyles, editorToolbarStyles, editorContentStyles } from './editorStyles'

/**
 * 폼용 Tiptap 에디터 필드 (라벨 + 툴바 + 에디터 + 이미지/링크 팝오버).
 * editor가 준비된 경우에만 EditorContent/EditorToolbar를 렌더해 React 훅 규칙 위반을 방지합니다.
 *
 * @param {string} label - 라벨 문구
 * @param {boolean} [required=false] - 필수 여부 (라벨 옆 * 표시)
 * @param {string} [value=''] - 에디터 HTML 값 (controlled)
 * @param {function} [onChange] - 값 변경 시 호출 (html: string) => void
 * @param {boolean} [disabled] - 비활성화 시 스타일만 적용 (에디터 자체는 비활성 API 없음)
 */
const TiptapEditorField = ({ label = '', required = false, value = '', onChange, disabled }) => {
  const theme = useTheme()
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false)
  const imageUploadRef = useRef(null)
  const linkButtonRef = useRef(null)

  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const { editor } = useNoticeEditor(value, html => onChangeRef.current?.(html ?? ''))

  const formLabelSx = {
    fontSize: theme.typography?.InputLabel?.fontSize ?? theme.typography.body2.fontSize,
    lineHeight: 1.153,
    marginBottom: theme.spacing(1),
    color: 'var(--mui-palette-text-primary)',
    whiteSpace: 'nowrap'
  }

  const handleOpenImagePopover = useCallback(() => imageUploadRef.current?.openFileDialog(), [])
  const handleInsertImage = useCallback(
    imageSrc => {
      if (imageSrc && editor) editor.chain().focus().setImage({ src: imageSrc }).run()
    },
    [editor]
  )
  const handleToggleLink = useCallback(() => {
    if (!editor) return
    if (editor.isActive('link')) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
    } else {
      setLinkPopoverOpen(true)
    }
  }, [editor])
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

  return (
    <Box>
      <Box sx={formLabelSx}>
        {label}
        {required && <span style={{ color: 'var(--mui-palette-error-main)' }}> *</span>}
      </Box>
      <Box sx={editorContainerStyles}>
        <Box sx={editorToolbarStyles}>
          {editor ? (
            <>
              <EditorToolbar
                editor={editor}
                onImageClick={handleOpenImagePopover}
                onLinkClick={handleToggleLink}
                linkButtonRef={linkButtonRef}
              />
              <Divider sx={{ mx: 4 }} />
            </>
          ) : null}
        </Box>
        <Box sx={editorContentStyles} onMouseDown={handleEditorMouseDown}>
          {editor ? <EditorContent editor={editor} /> : null}
        </Box>
      </Box>
      <ImageUploadPopover ref={imageUploadRef} onInsert={handleInsertImage} />
      <LinkPopover
        open={linkPopoverOpen}
        anchorEl={linkButtonRef.current}
        onClose={() => setLinkPopoverOpen(false)}
        editor={editor}
      />
    </Box>
  )
}

export default TiptapEditorField
