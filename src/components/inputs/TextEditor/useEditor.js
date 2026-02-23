'use client'

import { useEffect, useRef } from 'react'

import { useEditor } from '@tiptap/react'

import { editorExtensions } from './editorConfig'

export const useNoticeEditor = (initialContent = '', onContentUpdate) => {
  const contentRef = useRef(initialContent)

  const editor = useEditor({
    extensions: editorExtensions,
    immediatelyRender: false,
    content: initialContent,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()

      contentRef.current = html
      onContentUpdate?.(html)
    }
  })

  // 초기/외부 value 변경 시 에디터 내용 동기화 (빈 문자열 포함)
  useEffect(() => {
    const content = initialContent ?? ''
    if (editor != null && contentRef.current !== content) {
      editor.commands.setContent(content)
      contentRef.current = content
    }
  }, [editor, initialContent])

  return { editor }
}
