'use client'

import { useEffect, useState } from 'react'

import { useDropzone } from 'react-dropzone'

import { DROPZONE_ERROR_MESSAGES } from './dropzoneConfigs'

/**
 * useDropzoneFile - 파일 업로드 공용 로직
 * Dropzone 기본 기능 및 파일 상태 관리
 */
export const useDropzoneFile = ({ config, showAlert }) => {
  const [files, setFiles] = useState([])
  const [dropzoneDisabled, setDropzoneDisabled] = useState(false)

  /**
   * 파일 리스트 변경 시 드롭존 상태 업데이트
   */
  useEffect(() => {
    setDropzoneDisabled(files.length > 0)
  }, [files])

  /**
   * Dropzone 에러 처리
   */
  const handleDropRejected = fileRejections => {
    const rejection = fileRejections[0]

    if (!rejection) return

    const errors = rejection.errors
    const isFileTooLarge = errors.some(e => e.code === 'file-too-large')
    const isInvalidType = errors.some(e => e.code === 'file-invalid-type')

    // config.type에 따라 에러 메시지 선택
    const errorMessages = DROPZONE_ERROR_MESSAGES[config.type]

    if (isFileTooLarge) {
      showAlert({
        title: errorMessages.title,
        message: errorMessages.fileTooLarge
      })
    } else if (isInvalidType) {
      showAlert({
        title: errorMessages.title,
        message: errorMessages.invalidType
      })
    } else {
      showAlert({
        title: errorMessages.title,
        message: errorMessages.unknown
      })
    }
  }

  /**
   * Dropzone 설정
   */
  const { getRootProps, getInputProps } = useDropzone({
    ...config,
    onDrop: acceptedFiles => {
      setFiles(prevFiles => {
        // 중복 파일명 체크
        const existingFileNames = prevFiles.map(file => file.name)
        const duplicateFiles = acceptedFiles.filter(file => existingFileNames.includes(file.name))

        if (duplicateFiles.length > 0) {
          // 중복되지 않은 파일만 추가
          const newFiles = acceptedFiles.filter(file => !existingFileNames.includes(file.name))

          return [...prevFiles, ...newFiles.map(file => Object.assign(file))]
        }

        return [...prevFiles, ...acceptedFiles.map(file => Object.assign(file))]
      })
    },
    onDropRejected: handleDropRejected
  })

  /**
   * 파일 제거 핸들러
   */
  const handleRemoveFile = file => {
    setFiles(prevFiles => prevFiles.filter(i => i.name !== file.name))
  }

  /**
   * 파일 상태 초기화
   */
  const resetFiles = () => {
    setFiles([])
    setDropzoneDisabled(false)
  }

  return {
    files,
    dropzoneDisabled,
    getRootProps,
    getInputProps,
    handleRemoveFile,
    resetFiles,
    setFiles
  }
}
