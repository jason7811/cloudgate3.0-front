'use client'

/* React Imports */
import { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'
import {
  categoryOptions,
  subCategoryOptions,
  detailCategoryOptions
} from '@/app/(dashboard)/brand/ai-service/_components/lib/categoryMockData'

import api from '@/api/brandApi'

/**
 * 카카오 상담톡 다이얼로그 비즈니스 로직 훅
 */
export const useKakaoCounselDialog = ({ isLinked, channel, onClose, brandId, isOpen }) => {
  // 상태 관리
  const [isTokenSent, setIsTokenSent] = useState(false)
  const [isLinkSuccessAlertOpen, setIsLinkSuccessAlertOpen] = useState(false)

  const isInitializingRef = useRef(false)

  // 폼 관리
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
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

  // 카테고리 옵션 데이터 (신규 추가 기능 제외, 선택만 가능)
  // const categoryOptionsData = useMemo(() => {
  //   const baseSubOptions = category ? subCategoryOptions[category] || [] : []
  //   const baseDetailOptions = category && subCategory ? detailCategoryOptions[subCategory] || [] : []

  //   return {
  //     category: categoryOptions,
  //     subCategory: category ? baseSubOptions : [],
  //     detailCategory: category && subCategory ? baseDetailOptions : []
  //   }
  // }, [category, subCategory])
  const [categoryOptionsData, setCategoryOptionsData] = useState({
    category: [],
    subCategory: [],
    detailCategory: []
  })

  useEffect(() => {
    if (!isOpen) return

    reset()
    setIsTokenSent(false)

    setCategoryOptionsData({
      category: [],
      subCategory: [],
      detailCategory: []
    })
  }, [isOpen, reset])

  // 대분류 조회
  useEffect(() => {
    if (!isOpen) return

    api
      .channelLinkApi()
      .getKakaoCategories({
        sendData: {
          categoryType: 'MAJOR',
          parentMajorCode: null,
          parentMiddleCode: null
        }
      })
      .then(res => {
        const mapped = (res?.data ?? []).map(item => ({
          id: item.code,
          name: item.name
        }))

        setCategoryOptionsData(prev => ({
          ...prev,
          category: mapped
        }))
      })
  }, [isOpen])

  // 중분류 조회
  useEffect(() => {
    if (!category) return

    api
      .channelLinkApi()
      .getKakaoCategories({
        sendData: {
          categoryType: 'MIDDLE',
          parentMajorCode: category,
          parentMiddleCode: null
        }
      })
      .then(res => {
        const mapped = (res?.data ?? []).map(item => ({
          id: item.code,
          name: item.name
        }))

        setCategoryOptionsData(prev => ({
          ...prev,
          subCategory: mapped,
          detailCategory: []
        }))
      })
  }, [category])

  // 소분류 조회
  useEffect(() => {
    if (!category || !subCategory) return

    api
      .channelLinkApi()
      .getKakaoCategories({
        sendData: {
          categoryType: 'MINOR',
          parentMajorCode: category,
          parentMiddleCode: subCategory
        }
      })
      .then(res => {
        const mapped = (res?.data ?? []).map(item => ({
          id: item.code,
          name: item.name
        }))

        setCategoryOptionsData(prev => ({
          ...prev,
          detailCategory: mapped
        }))
      })
  }, [category, subCategory])

  useEffect(() => {
    console.log('category changed:', category)
    console.log('subCategory changed:', subCategory)
    console.log('detailCategory changed:', detailCategory)
  }, [category, subCategory, detailCategory])

  // 버튼 활성화 조건
  const isTokenSendEnabled =
    !isTokenSent && Boolean(kakaoCounselChannelId?.trim()) && Boolean(kakaoCounselChannelPhoneNumber?.trim())

  const isLinkEnabled = isTokenSent && Boolean(category) && Boolean(subCategory) && Boolean(detailCategory)

  // 연동 상태 텍스트
  const statusText = isLinked ? '연동 완료' : '연동 전'

  // 카테고리 변경 처리 (하위 카테고리 초기화만)
  const handleCategoryChange = useCallback(
    (type, value) => {
      console.log('category changed:', type, value)
      if (type === 'category' && value) {
        // 대분류 변경 시 중분류, 소분류 초기화
        setValue('subCategory', '', { shouldValidate: false })
        setValue('detailCategory', '', { shouldValidate: false })
      } else if (type === 'subCategory' && value) {
        // 중분류 변경 시 소분류 초기화
        setValue('detailCategory', '', { shouldValidate: false })
      }
    },
    [setValue]
  )

  // 핸들러 함수들
  const handleTokenSend = () => {
    // TODO: 인증토큰 발송 API 호출
    console.log('인증토큰 발송:', { kakaoCounselChannelId, kakaoCounselChannelPhoneNumber })

    setIsTokenSent(true)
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
    detailCategory,

    // 카테고리
    categoryManagement: {
      categoryOptionsData,
      handleCategoryChange
    },
    filteredCategoryOptionsData: categoryOptionsData,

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
