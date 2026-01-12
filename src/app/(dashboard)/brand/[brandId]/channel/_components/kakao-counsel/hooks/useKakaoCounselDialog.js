import { useState, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'
import { useCategoryManagement } from '@features/brand/ai-service/hooks'
import {
  NEW_CATEGORY_VALUE,
  NEW_SUB_CATEGORY_VALUE,
  NEW_DETAIL_CATEGORY_VALUE
} from '@features/brand/ai-service/lib/constants'

/**
 * 카카오 상담톡 다이얼로그 비즈니스 로직 훅
 */
export const useKakaoCounselDialog = ({ isLinked, channel, onClose }) => {
  // 상태 관리
  const [isTokenSent, setIsTokenSent] = useState(false)
  const [isLinkSuccessAlertOpen, setIsLinkSuccessAlertOpen] = useState(false)

  // 폼 관리
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(VALIDATION_SCHEMAS.kakaoCounsel),
    mode: 'onChange',
    defaultValues: {
      kakaoCounselChannelId: '',
      kakaoCounselChannelPhoneNumber: '',
      category: '',
      subCategory: '',
      detailCategory: ''
    }
  })

  // 폼 값 감시
  const category = watch('category')
  const subCategory = watch('subCategory')
  const detailCategory = watch('detailCategory')
  const kakaoCounselChannelId = watch('kakaoCounselChannelId')
  const kakaoCounselChannelPhoneNumber = watch('kakaoCounselChannelPhoneNumber')

  // 카테고리 관리
  const categoryManagement = useCategoryManagement(category, subCategory, setValue)

  // 신규 추가 옵션을 제외한 카테고리 옵션 데이터
  const filteredCategoryOptionsData = useMemo(() => {
    const filterNewOptions = options =>
      options.filter(opt => {
        const id = typeof opt === 'object' ? opt.id : opt
        return id !== NEW_CATEGORY_VALUE && id !== NEW_SUB_CATEGORY_VALUE && id !== NEW_DETAIL_CATEGORY_VALUE
      })

    return {
      category: filterNewOptions(categoryManagement.categoryOptionsData.category),
      subCategory: filterNewOptions(categoryManagement.categoryOptionsData.subCategory),
      detailCategory: filterNewOptions(categoryManagement.categoryOptionsData.detailCategory)
    }
  }, [categoryManagement.categoryOptionsData])

  // 버튼 활성화 조건
  const isTokenSendEnabled =
    !isTokenSent && Boolean(kakaoCounselChannelId?.trim()) && Boolean(kakaoCounselChannelPhoneNumber?.trim())
  const isLinkEnabled = isTokenSent && Boolean(category) && Boolean(subCategory) && Boolean(detailCategory)

  // 연동 상태 텍스트
  const statusText = isLinked ? '연동 완료' : '연동 전'

  // 핸들러 함수들
  const handleTokenSend = () => {
    // TODO: 인증토큰 발송 API 호출
    console.log('인증토큰 발송:', { kakaoCounselChannelId, kakaoCounselChannelPhoneNumber })
    setIsTokenSent(true)
  }

  const handleCategoryChange = (type, value, newValue) => {
    categoryManagement.handleCategoryChange(type, value, newValue)
  }

  const onSubmit = data => {
    console.log('제출 데이터:', data)
    setIsLinkSuccessAlertOpen(true)
  }

  const handleLinkSuccessAlertConfirm = () => {
    setIsLinkSuccessAlertOpen(false)
    onClose()
  }

  const handleUnlink = () => {
    // TODO: 연동 해지 API 호출
    console.log('연동 해지')
    onClose()
  }

  return {
    // 상태
    isLinkSuccessAlertOpen,
    statusText,
    // 폼
    control,
    handleSubmit,
    setValue,
    errors,
    // 폼 값
    category,
    subCategory,
    // 카테고리
    categoryManagement,
    filteredCategoryOptionsData,
    // 버튼 활성화
    isTokenSendEnabled,
    isLinkEnabled,
    // 핸들러
    handleTokenSend,
    handleCategoryChange,
    onSubmit,
    handleLinkSuccessAlertConfirm,
    handleUnlink
  }
}
