import { useState, useCallback, useMemo } from 'react'
import { categoryOptions, subCategoryOptions, detailCategoryOptions } from '@features/brand/ai-service/lib/categoryData'
import {
  NEW_CATEGORY_VALUE,
  NEW_SUB_CATEGORY_VALUE,
  NEW_DETAIL_CATEGORY_VALUE
} from '@features/brand/ai-service/lib/constants'

/**
 * 카테고리 관리 커스텀 훅
 * - 동적 카테고리 옵션 관리
 * - 카테고리 옵션 생성
 * - 카테고리 추가/변경 로직
 */
export const useCategoryManagement = (category, subCategory, setValue) => {
  const [newCategoryInput, setNewCategoryInput] = useState('')
  const [categoryType, setCategoryType] = useState(null)
  const [isDuplicateChecked, setIsDuplicateChecked] = useState(false)
  const [dynamicOptions, setDynamicOptions] = useState({
    category: [],
    subCategory: {},
    detailCategory: {}
  })

  // 신규 옵션 맵 (메모이제이션)
  const newOptionMap = useMemo(
    () => ({
      category: { id: NEW_CATEGORY_VALUE, name: '대분류 신규 추가' },
      subCategory: { id: NEW_SUB_CATEGORY_VALUE, name: '중분류 신규 추가' },
      detailCategory: { id: NEW_DETAIL_CATEGORY_VALUE, name: '소분류 신규 추가' }
    }),
    []
  )

  // 분류 옵션 생성 함수
  const getCategoryOptions = useCallback(
    (type, baseOptions, dynamicItems, parentKey = null) => {
      const newOption = newOptionMap[type]
      const dynamicList = parentKey ? dynamicItems[parentKey] || [] : dynamicItems

      // 기존 옵션 필터링 (동적 항목과 중복 제외)
      const filteredBaseOptions = parentKey
        ? baseOptions.filter(opt => !dynamicList.some(dyn => dyn.id === opt.id))
        : baseOptions

      return [newOption, ...dynamicList, ...filteredBaseOptions]
    },
    [newOptionMap]
  )

  // 현재 가능한 분류 옵션들
  const categoryOptionsData = useMemo(() => {
    const baseSubOptions = category ? subCategoryOptions[category] || [] : []
    const baseDetailOptions = category && subCategory ? detailCategoryOptions[subCategory] || [] : []

    return {
      category: getCategoryOptions('category', categoryOptions, dynamicOptions.category),
      subCategory: category
        ? getCategoryOptions('subCategory', baseSubOptions, dynamicOptions.subCategory, category)
        : [],
      detailCategory:
        category && subCategory
          ? getCategoryOptions('detailCategory', baseDetailOptions, dynamicOptions.detailCategory, subCategory)
          : []
    }
  }, [category, subCategory, dynamicOptions, getCategoryOptions])

  // 하위 카테고리 초기화 맵
  const resetChildCategories = {
    category: () => {
      setValue('subCategory', '', { shouldValidate: false })
      setValue('detailCategory', '', { shouldValidate: false })
    },
    subCategory: () => {
      setValue('detailCategory', '', { shouldValidate: false })
    },
    detailCategory: () => {}
  }

  // 카테고리 변경 처리
  const handleCategoryChange = useCallback(
    (type, value, newValue) => {
      if (value === newValue) {
        setCategoryType(type)
        setValue(type, '', { shouldValidate: false })
      } else if (value) {
        setCategoryType(null)
        // 하위 카테고리 초기화
        const resetFn = resetChildCategories[type]
        if (resetFn) resetFn()
      }
    },
    [setValue]
  )

  // 중복 체크가 필요한지 판단
  const isDuplicateCheckRequired = useMemo(() => {
    // 대분류를 신규등록한 경우 → 중분류, 소분류 추가 시 중복체크 불필요
    if (categoryType === 'subCategory' || categoryType === 'detailCategory') {
      if (category === NEW_CATEGORY_VALUE || dynamicOptions.category.some(opt => opt.id === category)) {
        return false
      }
    }
    // 중분류를 신규등록한 경우 → 소분류 추가 시 중복체크 불필요
    if (categoryType === 'detailCategory') {
      if (
        subCategory === NEW_SUB_CATEGORY_VALUE ||
        dynamicOptions.subCategory[category]?.some(opt => opt.id === subCategory)
      ) {
        return false
      }
    }
    // 그 외의 경우 중복체크 필요
    return true
  }, [categoryType, category, subCategory, dynamicOptions])

  // 중복 체크 핸들러
  const handleDuplicateCheck = useCallback(() => {
    if (!newCategoryInput.trim()) {
      return
    }
    // TODO: 실제 중복 체크 API 호출
    console.log('중복 체크', newCategoryInput, categoryType)
    setIsDuplicateChecked(true)
  }, [newCategoryInput, categoryType])

  // 분류 추가 핸들러
  const handleAddCategory = useCallback(() => {
    if (!newCategoryInput.trim() || !categoryType) {
      return
    }
    // 중복체크가 필요한 경우에만 체크
    if (isDuplicateCheckRequired && !isDuplicateChecked) {
      return
    }

    const newId = `new_${Date.now()}`
    const newItem = { id: newId, name: newCategoryInput.trim() }

    // 카테고리 타입별 업데이트 로직 맵
    const updateStrategies = {
      category: () => {
        setDynamicOptions(prev => ({ ...prev, category: [newItem] }))
        setValue('category', newId)
      },
      subCategory: () => {
        if (!category) return
        setDynamicOptions(prev => ({
          ...prev,
          subCategory: { ...prev.subCategory, [category]: [newItem] }
        }))
        setValue('subCategory', newId)
      },
      detailCategory: () => {
        if (!category || !subCategory) return
        setDynamicOptions(prev => ({
          ...prev,
          detailCategory: { ...prev.detailCategory, [subCategory]: [newItem] }
        }))
        setValue('detailCategory', newId)
      }
    }

    // 해당 타입의 업데이트 로직 실행
    const updateStrategy = updateStrategies[categoryType]
    if (updateStrategy) {
      updateStrategy()
    }

    // 초기화
    setNewCategoryInput('')
    setIsDuplicateChecked(false)
    setCategoryType(null)
  }, [newCategoryInput, isDuplicateChecked, categoryType, category, subCategory, setValue, isDuplicateCheckRequired])

  // 입력 변경 핸들러
  const handleInputChange = useCallback(e => {
    setNewCategoryInput(e.target.value)
    setIsDuplicateChecked(false)
  }, [])

  // 초기화 함수
  const resetCategoryState = useCallback(() => {
    setNewCategoryInput('')
    setCategoryType(null)
    setIsDuplicateChecked(false)
    setDynamicOptions({
      category: [],
      subCategory: {},
      detailCategory: {}
    })
  }, [])

  return {
    // 상태
    newCategoryInput,
    categoryType,
    setCategoryType,
    isDuplicateChecked,
    isDuplicateCheckRequired,
    categoryOptionsData,
    // 핸들러
    handleCategoryChange,
    handleDuplicateCheck,
    handleAddCategory,
    handleInputChange,
    resetCategoryState
  }
}
