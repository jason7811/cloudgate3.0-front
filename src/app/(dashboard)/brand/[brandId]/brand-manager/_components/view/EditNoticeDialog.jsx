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

import { useEditor, EditorContent } from '@tiptap/react'
import { StarterKit } from '@tiptap/starter-kit'
import { Underline } from '@tiptap/extension-underline'
import { Placeholder } from '@tiptap/extension-placeholder'
import { TextAlign } from '@tiptap/extension-text-align'
import OrderedList from '@tiptap/extension-ordered-list'
import BulletList from '@tiptap/extension-bullet-list'
import ListItem from '@tiptap/extension-list-item'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'

import CustomDialogTitle from '@/components/BaseDialog/CustomDialogTitle'
import CustomTextField from '@core/components/mui/TextField'
import AlertTwc from '@components/AlertTwc/AlertTwc'

import NoticeEditorToolbar from './NoticeEditorToolbar'
import ImageUploadPopover from './ImageUploadPopover'
import Divider from '@mui/material/Divider'

const EditNoticeDialog = ({ open, onClose, data }) => {
  const [formData, setFormData] = useState({
    category: '공지',
    title: '',
    content: '',
    isPinned: false,
    isExposed: false
  })
  const [alertOpen, setAlertOpen] = useState(false)
  const [linkDialogOpen, setLinkDialogOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const imageUploadRef = useRef(null)

  // TipTap 에디터 초기화
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        orderedList: false,
        bulletList: false,
        listItem: false
      }),
      Placeholder.configure({
        placeholder: '내용을 입력하세요.'
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph']
      }),
      Underline,
      OrderedList,
      BulletList,
      ListItem,
      Image,
      Link.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: 'https',
        protocols: ['http', 'https'],
        isAllowedUri: (url, ctx) => {
          try {
            // construct URL
            const parsedUrl = url.includes(':') ? new URL(url) : new URL(`${ctx.defaultProtocol}://${url}`)
            // use default validation
            if (!ctx.defaultValidate(parsedUrl.href)) {
              return false
            }
            // disallowed protocols
            const disallowedProtocols = ['ftp', 'file', 'mailto']
            const protocol = parsedUrl.protocol.replace(':', '')
            if (disallowedProtocols.includes(protocol)) {
              return false
            }
            // only allow protocols specified in ctx.protocols
            const allowedProtocols = ctx.protocols.map(p => (typeof p === 'string' ? p : p.scheme))
            if (!allowedProtocols.includes(protocol)) {
              return false
            }
            // disallowed domains
            const disallowedDomains = ['example-phishing.com', 'malicious-site.net']
            const domain = parsedUrl.hostname
            if (disallowedDomains.includes(domain)) {
              return false
            }
            // all checks have passed
            return true
          } catch {
            return false
          }
        },
        shouldAutoLink: url => {
          try {
            // construct URL
            const parsedUrl = url.includes(':') ? new URL(url) : new URL(`https://${url}`)
            // only auto-link if the domain is not in the disallowed list
            const disallowedDomains = ['example-no-autolink.com', 'another-no-autolink.com']
            const domain = parsedUrl.hostname
            return !disallowedDomains.includes(domain)
          } catch {
            return false
          }
        }
      })
    ],
    immediatelyRender: false,
    content: formData.content,
    onUpdate: ({ editor }) => {
      setFormData(prev => ({
        ...prev,
        content: editor.getHTML()
      }))
    }
  })

  // 데이터가 변경되면 폼 데이터 업데이트
  useEffect(() => {
    if (data) {
      const newFormData = {
        category: data.category || '공지',
        title: data.title || '',
        content: data.content || '',
        isPinned: data.isPinned || false,
        isExposed: data.isExposed || false
      }
      setFormData(newFormData)
      // 에디터 내용 업데이트
      if (editor && data.content) {
        editor.commands.setContent(data.content)
      }
    }
  }, [data, editor])

  const handleOpenImagePopover = () => {
    imageUploadRef.current?.openFileDialog()
  }

  const handleInsertImage = imageSrc => {
    if (!imageSrc) return
    editor.chain().focus().setImage({ src: imageSrc }).run()
  }

  const handleToggleLink = useCallback(() => {
    if (!editor) return

    // 링크가 이미 활성화되어 있으면 해제
    if (editor.isActive('link')) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }

    // 링크가 없으면 다이얼로그 열기
    const previousUrl = editor.getAttributes('link').href || ''
    setLinkUrl(previousUrl)
    setLinkDialogOpen(true)
  }, [editor])

  const handleLinkDialogClose = () => {
    setLinkDialogOpen(false)
    setLinkUrl('')
  }

  const handleLinkDialogConfirm = () => {
    if (!editor) return

    // URL이 비어있으면 링크 해제
    if (!linkUrl.trim()) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      handleLinkDialogClose()
      return
    }

    // URL 설정
    try {
      let finalUrl = linkUrl.trim()
      // 프로토콜이 없으면 https:// 추가
      if (!finalUrl.includes('://')) {
        finalUrl = `https://${finalUrl}`
      }
      editor.chain().focus().extendMarkRange('link').setLink({ href: finalUrl }).run()
      handleLinkDialogClose()
    } catch (e) {
      alert('유효하지 않은 URL입니다.')
    }
  }

  const handleEditorContainerMouseDown = useCallback(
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

  if (!editor) {
    return null
  }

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
            <Box
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '4px',
                overflow: 'hidden',
                height: '300px',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <Box
                sx={{
                  position: 'sticky',
                  top: 0,
                  zIndex: 1,
                  backgroundColor: 'background.paper',
                  borderColor: 'divider'
                }}
              >
                <NoticeEditorToolbar
                  editor={editor}
                  onImageClick={handleOpenImagePopover}
                  onLinkClick={handleToggleLink}
                />
                <Divider sx={{ mx: 4 }} />
              </Box>
              <Box
                sx={{
                  overflowY: 'auto',
                  flex: 1,
                  px: 4,
                  py: 3,
                  cursor: 'text',
                  '& .ProseMirror': {
                    outline: 'none',
                    minHeight: '100%',
                    cursor: 'text',
                    '& p.is-editor-empty:first-child::before': {
                      content: 'attr(data-placeholder)',
                      float: 'left',
                      color: 'text.disabled',
                      pointerEvents: 'none'
                    },
                    '&.ProseMirror-focused p.is-editor-empty:first-child::before': {
                      content: '""'
                    }
                  },
                  '& .ProseMirror ul': {
                    listStyle: 'disc',
                    paddingInlineStart: '1.25rem'
                  },
                  '& .ProseMirror ol': {
                    listStyle: 'decimal',
                    paddingInlineStart: '1.25rem'
                  },
                  '& .ProseMirror li': {
                    marginBottom: '0.25rem'
                  },
                  '& .ProseMirror a': {
                    color: 'primary.main',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    '&:hover': {
                      color: 'primary.dark',
                      textDecoration: 'underline'
                    }
                  }
                }}
                onMouseDown={handleEditorContainerMouseDown}
              >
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
        <Button variant='tonal' color='secondary' onClick={handleClose}>
          취소
        </Button>
        <Button variant='contained' onClick={handleSave}>
          저장
        </Button>
      </DialogActions>
      <AlertTwc message='상담 공지사항이 수정되었습니다.' isOpen={alertOpen} callbackAlertEvent={handleAlertClose} />
      <ImageUploadPopover ref={imageUploadRef} onInsert={handleInsertImage} />

      {/* 링크 입력 다이얼로그 */}
      <Dialog open={linkDialogOpen} onClose={handleLinkDialogClose} fullWidth maxWidth='xs'>
        <CustomDialogTitle title='링크 추가' subtitle='URL을 입력하세요.' />
        <DialogContent sx={{ px: 6, py: 4 }}>
          <CustomTextField
            fullWidth
            labelText='URL'
            value={linkUrl}
            onChange={e => setLinkUrl(e.target.value)}
            placeholder='https://example.com'
            autoFocus
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleLinkDialogConfirm()
              }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ pb: 6, px: 6, flexDirection: 'row', justifyContent: 'center', gap: 2 }}>
          <Button variant='tonal' color='secondary' onClick={handleLinkDialogClose}>
            취소
          </Button>
          <Button variant='contained' onClick={handleLinkDialogConfirm}>
            확인
          </Button>
        </DialogActions>
      </Dialog>
    </Dialog>
  )
}

export default EditNoticeDialog
