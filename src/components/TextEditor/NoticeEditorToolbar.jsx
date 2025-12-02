import { useRef } from 'react'
import classnames from 'classnames'
import Box from '@mui/material/Box'
import CustomIconButton from '@core/components/mui/IconButton'
import { useEditorState } from '@tiptap/react'

// 툴바 버튼 설정
const toolbarButtons = [
  {
    id: 'bold',
    icon: 'tabler-bold',
    command: editor => editor.chain().focus().toggleBold().run(),
    isActive: editor => editor.isActive('bold')
  },
  {
    id: 'italic',
    icon: 'tabler-italic',
    command: editor => editor.chain().focus().toggleItalic().run(),
    isActive: editor => editor.isActive('italic')
  },
  {
    id: 'underline',
    icon: 'tabler-underline',
    command: editor => editor.chain().focus().toggleUnderline().run(),
    isActive: editor => editor.isActive('underline')
  },
  {
    id: 'orderedList',
    icon: 'tabler-list-numbers',
    command: editor => editor.commands.toggleOrderedList(),
    isActive: editor => editor.isActive('orderedList')
  },
  {
    id: 'bulletList',
    icon: 'tabler-list',
    command: editor => editor.commands.toggleBulletList(),
    isActive: editor => editor.isActive('bulletList')
  }
]

const NoticeEditorToolbar = ({ editor, onImageClick, onLinkClick, linkButtonRef }) => {
  if (!editor) return null

  // 링크 상태 추적
  const editorState = useEditorState({
    editor,
    selector: ctx => ({ isLink: ctx.editor.isActive('link') })
  })

  const isLinkActive = editorState.isLink

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, px: 4, paddingBottom: 3, paddingTop: 4 }}>
      {/* 포맷팅 버튼들 */}
      {toolbarButtons.map(({ id, icon, command, isActive }) => {
        const active = isActive(editor)
        return (
          <CustomIconButton
            key={id}
            {...(active && { color: 'primary' })}
            variant='tonal'
            size='small'
            onClick={() => command(editor)}
          >
            <i className={classnames(icon, { 'text-textSecondary': !active })} />
          </CustomIconButton>
        )
      })}

      {/* 이미지 버튼 */}
      <CustomIconButton variant='tonal' size='small' onClick={onImageClick}>
        <i className='tabler-photo' style={{ color: 'primary' }} />
      </CustomIconButton>

      {/* 링크 버튼 */}
      <CustomIconButton
        ref={linkButtonRef}
        {...(isLinkActive && { color: 'primary' })}
        variant='tonal'
        size='small'
        onClick={onLinkClick}
        title={isLinkActive ? '링크 해제' : '링크 추가'}
      >
        <i
          className={classnames(isLinkActive ? 'tabler-link-off' : 'tabler-link', {
            'text-textSecondary': !isLinkActive
          })}
        />
      </CustomIconButton>
    </Box>
  )
}

export default NoticeEditorToolbar
