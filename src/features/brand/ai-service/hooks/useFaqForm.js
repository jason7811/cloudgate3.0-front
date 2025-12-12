import { useCallback, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { faqSchema, DEFAULT_FORM_VALUES } from '@features/brand/ai-service/lib/constants'

/**
 * FAQ 폼 관리 커스텀 훅
 */
export const useFaqForm = (faqData, isOpen) => {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: DEFAULT_FORM_VALUES,
    mode: 'onChange',
    resolver: yupResolver(faqSchema)
  })

  const category = watch('category')
  const subCategory = watch('subCategory')
  const detailCategory = watch('detailCategory')

  // 폼 초기화
  const initializeForm = useCallback(
    (data = null) => {
      const initialValues = {
        category: data?.category || '',
        subCategory: data?.subCategory || '',
        detailCategory: data?.detailCategory || '',
        question: data?.question || '',
        answer: data?.answer || ''
      }
      reset(initialValues)
    },
    [reset]
  )

  // 다이얼로그가 열릴 때 폼 초기화
  useEffect(() => {
    if (isOpen) {
      initializeForm(faqData)
    }
  }, [isOpen, faqData, initializeForm])

  return {
    control,
    handleSubmit,
    watch,
    setValue,
    errors,
    category,
    subCategory,
    detailCategory,
    initializeForm
  }
}
