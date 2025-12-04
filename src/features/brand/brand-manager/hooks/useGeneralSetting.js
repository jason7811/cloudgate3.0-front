import { useState, useRef, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'
import { useBrandName } from '@/components/TitleHeader/hooks/useBrandName'
import { bytesToMB } from '../lib/utils'
import { MAX_FILE_SIZE_MB } from '../lib/constants'

export const useGeneralSetting = () => {
  const params = useParams()
  const brandId = params?.brandId
  const brandName = useBrandName(brandId)
  const [uploadedFile, setUploadedFile] = useState(null)
  const fileInputRef = useRef(null)

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty, isValid }
  } = useForm({
    defaultValues: {
      contentName: '',
      ticketId: '',
      homepageUrl: '',
      businessName: '',
      businessRegistrationNumber: '',
      storeIntroduction: ''
    },
    mode: 'onChange',
    resolver: yupResolver(VALIDATION_SCHEMAS.baseSetting)
  })

  const ticketId = watch('ticketId')

  // 브랜드명 자동 입력
  useEffect(() => {
    if (brandName) {
      setValue('contentName', brandName)
    }
  }, [brandName, setValue])

  const handleFileChange = event => {
    const file = event.target.files?.[0]
    if (file) {
      setUploadedFile(file)
    }
  }

  const handleRemoveFile = () => {
    setUploadedFile(null)
    // input 요소의 value를 리셋하여 같은 파일을 다시 선택할 수 있도록 함
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDownloadFile = () => {
    if (!uploadedFile) return

    // Blob URL 생성
    const url = URL.createObjectURL(uploadedFile)
    const link = document.createElement('a')
    link.href = url
    link.download = uploadedFile.name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    // 메모리 해제
    URL.revokeObjectURL(url)
  }

  return {
    brandName,
    uploadedFile,
    fileInputRef,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    errors,
    isDirty,
    isValid,
    ticketId,
    handleFileChange,
    handleRemoveFile,
    handleDownloadFile,
    bytesToMB,
    MAX_FILE_SIZE_MB
  }
}
