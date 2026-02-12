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
  const [isLinkSuccessAlertOpen, setIsLinkSuccessAlertOpen] = useState(false)

  const [isValidKakaoAccount, setIsValidKakaoAccount] = useState(false) // 유효한 카카오 계정 상태 추가
  const [isOpenValidAccountAlertOpen, setIsOpenValidAccountAlertOpen] = useState(false) //  토큰 발송 성공 알림창 상태 추가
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
      kakaoToken: '',
      category: '',
      subCategory: '',
      minorCategory: '',
      kakaoCounselAuthToken: '' //  인증토큰 필드 추가
    }
  })

  // 폼 값 감시
  const category = watch('category')
  const subCategory = watch('subCategory')
  const minorCategory = watch('minorCategory')
  const kakaoCounselChannelId = watch('kakaoCounselChannelId')
  const kakaoCounselChannelPhoneNumber = watch('kakaoCounselChannelPhoneNumber')
  const kakaoCounselAuthToken = watch('kakaoCounselAuthToken') //  토큰 감시 추가

  // 카테고리 옵션 데이터 (신규 추가 기능 제외, 선택만 가능)
  // const categoryOptionsData = useMemo(() => {
  //   const baseSubOptions = category ? subCategoryOptions[category] || [] : []
  //   const baseDetailOptions = category && subCategory ? detailCategoryOptions[subCategory] || [] : []

  //   return {
  //     category: categoryOptions,
  //     subCategory: category ? baseSubOptions : [],
  //     minorCategory: category && subCategory ? baseDetailOptions : []
  //   }
  // }, [category, subCategory])
  const [categoryOptionsData, setCategoryOptionsData] = useState({
    category: [],
    subCategory: [],
    minorCategory: []
  })

  useEffect(() => {
    if (!isOpen) return

    reset()
    setIsValidKakaoAccount(false)
    setIsOpenValidAccountAlertOpen(false)

    setCategoryOptionsData({
      category: [],
      subCategory: [],
      minorCategory: []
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
          minorCategory: []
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
          minorCategory: mapped
        }))
      })
  }, [category, subCategory])

  useEffect(() => {
    console.log('category changed:', category)
    console.log('subCategory changed:', subCategory)
    console.log('minorCategory changed:', minorCategory)
  }, [category, subCategory, minorCategory])

  // 버튼 활성화 조건
  const isTokenSendEnabled =
    !isValidKakaoAccount && Boolean(kakaoCounselChannelId?.trim()) && Boolean(kakaoCounselChannelPhoneNumber?.trim())

  // REPLACE: 연동 활성화는 토큰 발송 성공 및 (토큰 입력값) 까지 확인하도록 변경
  const isLinkEnabled =
    isValidKakaoAccount &&
    Boolean(category) &&
    Boolean(subCategory) &&
    Boolean(minorCategory) &&
    Boolean(kakaoCounselAuthToken?.trim())

  // 연동 상태 텍스트
  const statusText = isLinked ? '연동 완료' : '연동 전'

  // 카테고리 변경 처리 (하위 카테고리 초기화만)
  const handleCategoryChange = useCallback(
    (type, value) => {
      console.log('category changed:', type, value)
      if (type === 'category' && value) {
        // 대분류 변경 시 중분류, 소분류 초기화
        setValue('subCategory', '', { shouldValidate: false })
        setValue('minorCategory', '', { shouldValidate: false })
      } else if (type === 'subCategory' && value) {
        // 중분류 변경 시 소분류 초기화
        setValue('minorCategory', '', { shouldValidate: false })
      }
    },
    [setValue]
  )

  // REPLACE: 인증토큰 발송 핸들러 (API 호출)
  const handleTokenSend = async () => {
    try {
      // 백엔드가 기대하는 쿼리 파라미터명으로 전달합니다: plusFriendId, phoneNumber
      const sendData = {
        plusFriendId: kakaoCounselChannelId,
        phoneNumber: kakaoCounselChannelPhoneNumber
      }

      const res = await api.channelLinkApi().requestTokenSend({ sendData })
      console.log('requestTokenSend response:', res)

      if (res.status === 200 && res.data === 'OK') {
        setIsValidKakaoAccount(true)
        setIsOpenValidAccountAlertOpen(true)
        // 토큰 입력 필드를 초기화(사용자가 새로운 토큰을 입력하도록)
        setValue('kakaoCounselAuthToken', '', { shouldValidate: false })
      } else {
        setIsValidKakaoAccount(false)
      }
    } catch (err) {
      console.log('requestTokenSend error:', err)
      setIsValidKakaoAccount(false)
    }
  }

  const onSubmit = data => {
    console.log('제출 데이터:', data)
    setIsLinkSuccessAlertOpen(true)
  }

  const handleLinkSuccessAlertConfirm = () => {
    setIsLinkSuccessAlertOpen(false)
    // Pass a safe payload object so parent handlers that expect a payload don't error
    // onClose({})
  }

  const handleTokenSuccessAlertConfirm = () => {
    setIsOpenValidAccountAlertOpen(false)

    // setIsValidKakaoAccount(false)
    // Pass a safe payload object so parent handlers that expect a payload don't error
    // onClose({})
  }

  const handleUnlink = () => {
    // TODO: 연동 해지 API 호출
    console.log('연동 해지')
    // Pass a safe payload object so parent handlers that expect a payload don't error
    // onClose({})
  }

  return {
    // 상태
    isLinkSuccessAlertOpen,
    statusText,
    isValidKakaoAccount, //  isValidKakaoAccount 반환 추가
    isOpenValidAccountAlertOpen, //  isOpenValidAccountAlertOpen 반환 추가

    // 폼
    control,
    handleSubmit,
    setValue,
    errors,

    // 폼 값
    category,
    subCategory,
    minorCategory,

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
    handleTokenSuccessAlertConfirm,
    handleUnlink
  }
}
