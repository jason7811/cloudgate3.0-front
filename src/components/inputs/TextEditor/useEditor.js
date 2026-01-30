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

  // 초기 내용 설정
  useEffect(() => {
    if (editor && initialContent && contentRef.current !== initialContent) {
      editor.commands.setContent(initialContent)
      contentRef.current = initialContent
    }
  }, [editor, initialContent])

  return { editor }
}
