// 에디터 스타일 설정
export const editorContainerStyles = {
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '4px',
  overflow: 'hidden',
  height: '300px',
  display: 'flex',
  flexDirection: 'column'
}

export const editorToolbarStyles = {
  position: 'sticky',
  top: 0,
  zIndex: 1,
  backgroundColor: 'background.paper',
  borderColor: 'divider'
}

export const editorContentStyles = {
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
}

