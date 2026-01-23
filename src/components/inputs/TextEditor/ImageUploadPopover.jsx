'use client'

import { useRef, useImperativeHandle, forwardRef } from 'react'

const ImageUploadPopover = forwardRef(({ onInsert }, ref) => {
  const fileInputRef = useRef(null)

  useImperativeHandle(ref, () => ({
    openFileDialog: () => {
      fileInputRef.current?.click()
    }
  }))

  const handleFileChange = event => {
    const files = event.target.files

    if (!files || files.length === 0) {
      // 파일 input 초기화 (같은 파일을 다시 선택할 수 있도록)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      return
    }

    // 모든 선택된 파일 처리
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) {
        alert(`${file.name}은(는) 이미지 파일이 아닙니다.`)

        return
      }

      const reader = new FileReader()

      reader.onload = () => {
        const imageSrc = typeof reader.result === 'string' ? reader.result : ''

        if (imageSrc) {
          onInsert?.(imageSrc)
        }
      }

      reader.onerror = () => {
        alert(`${file.name}을(를) 불러오지 못했습니다.`)
      }

      reader.readAsDataURL(file)
    })

    // 파일 input 초기화 (같은 파일을 다시 선택할 수 있도록)
    // setTimeout을 사용하여 onChange 이벤트가 완전히 처리된 후 초기화
    setTimeout(() => {
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }, 0)
  }

  return (
    <input
      ref={fileInputRef}
      type='file'
      accept='image/*'
      multiple
      style={{ display: 'none' }}
      onChange={handleFileChange}
    />
  )
})

ImageUploadPopover.displayName = 'ImageUploadPopover'

export default ImageUploadPopover
