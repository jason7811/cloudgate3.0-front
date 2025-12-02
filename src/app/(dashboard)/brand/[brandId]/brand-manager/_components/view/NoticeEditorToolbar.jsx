import classnames from 'classnames'

import Box from '@mui/material/Box'

import CustomIconButton from '@core/components/mui/IconButton'

import { useEditorState } from '@tiptap/react'

const NoticeEditorToolbar = ({ editor, onImageClick, onLinkClick }) => {
  if (!editor) {
    return null
  }

  // 에디터 선택 상태가 변경될 때마다 자동으로 업데이트
  const editorState = useEditorState({
    editor,
    selector: ctx => ({
      isLink: ctx.editor.isActive('link')
    })
  })

  const isLinkActive = editorState.isLink

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, px: 4, paddingBottom: 3, paddingTop: 4 }}>
      <CustomIconButton
        {...(editor.isActive('bold') && { color: 'primary' })}
        variant='tonal'
        size='small'
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <i className={classnames('tabler-bold', { 'text-textSecondary': !editor.isActive('bold') })} />
      </CustomIconButton>
      <CustomIconButton
        {...(editor.isActive('italic') && { color: 'primary' })}
        variant='tonal'
        size='small'
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <i className={classnames('tabler-italic', { 'text-textSecondary': !editor.isActive('italic') })} />
      </CustomIconButton>
      <CustomIconButton
        {...(editor.isActive('underline') && { color: 'primary' })}
        variant='tonal'
        size='small'
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <i className={classnames('tabler-underline', { 'text-textSecondary': !editor.isActive('underline') })} />
      </CustomIconButton>
      <CustomIconButton
        {...(editor.isActive('orderedList') && { color: 'primary' })}
        variant='tonal'
        size='small'
        onClick={() => editor.commands.toggleOrderedList()}
      >
        <i className={classnames('tabler-list-numbers', { 'text-textSecondary': !editor.isActive('orderedList') })} />
      </CustomIconButton>
      <CustomIconButton
        {...(editor.isActive('bulletList') && { color: 'primary' })}
        variant='tonal'
        size='small'
        onClick={() => editor.commands.toggleBulletList()}
      >
        <i className={classnames('tabler-list', { 'text-textSecondary': !editor.isActive('bulletList') })} />
      </CustomIconButton>
      <CustomIconButton variant='tonal' size='small' onClick={onImageClick}>
        <i className='tabler-photo' style={{ color: 'primary' }} />
      </CustomIconButton>
      <CustomIconButton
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
