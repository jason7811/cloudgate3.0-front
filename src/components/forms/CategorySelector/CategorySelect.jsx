'use client'

import { useState, useMemo, useCallback } from 'react'

import Grid from '@mui/material/Grid2'
import { Controller, useWatch } from 'react-hook-form'

import { SelectTwc } from '@/components/forms/SelectTwc'
import {
  NEW_CATEGORY_VALUE,
  NEW_SUB_CATEGORY_VALUE,
  NEW_DETAIL_CATEGORY_VALUE
} from '../../../app/(dashboard)/brand/ai-service/edit/_components/const'
import {
  categoryOptions,
  subCategoryOptions,
  detailCategoryOptions
} from '@/app/(dashboard)/brand/ai-service/_components/lib/categoryMockData'
import CategoryAddForm from './CategoryAddForm'

const SelectLabelMode = {
  aiFaq: {
    label: '질문 유형',
    placeholders: ['[대분류] 질문 유형', '[중분류] 질문 유형', '[소분류] 질문 유형']
  },
  kakaoCounsel: {
    label: null,
    placeholders: ['대분류', '중분류', '소분류']
  }
}

/**
 * 카테고리 선택 컴포넌트
 */
const CategorySelect = ({
  control,
  setValue,
  disabled = false,
  spacing = 1,
  selectLabelMode = 'aiFaq',
  selectLabel,
  showAddForm = true,
  allowNewCategory = true,
  categoryOptionsData: externalCategoryOptionsData
}) => {
  const labelMode = SelectLabelMode[selectLabelMode] || SelectLabelMode.aiFaq
  const finalLabel = selectLabel || labelMode.label

  // 폼 값 감시
  const category = useWatch({ control, name: 'category' })
  const subCategory = useWatch({ control, name: 'subCategory' })
  const detailCategory = useWatch({ control, name: 'detailCategory' })

  // 카테고리 관리 상태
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
      const dynamicList = parentKey ? dynamicItems[parentKey] || [] : dynamicItems

      // 기존 옵션 필터링 (동적 항목과 중복 제외)
      const filteredBaseOptions = parentKey
        ? baseOptions.filter(opt => !dynamicList.some(dyn => dyn.id === opt.id))
        : baseOptions

      // 신규 추가 옵션 포함 여부에 따라 반환
      if (allowNewCategory) {
        const newOption = newOptionMap[type]

        return [newOption, ...dynamicList, ...filteredBaseOptions]
      }

      return [...dynamicList, ...filteredBaseOptions]
    },
    [newOptionMap, allowNewCategory]
  )

  // 현재 가능한 분류 옵션들
  const categoryOptionsData = useMemo(() => {
    // 외부에서 categoryOptionsData를 전달받은 경우 그대로 사용
    if (externalCategoryOptionsData) {
      return externalCategoryOptionsData
    }

    // 대분류가 신규 추가 상태이거나 비어있으면 중분류, 소분류는 빈 배열
    if (!category || category === NEW_CATEGORY_VALUE) {
      return {
        category: getCategoryOptions('category', categoryOptions, dynamicOptions.category),
        subCategory: [],
        detailCategory: []
      }
    }

    const baseSubOptions = subCategoryOptions[category] || []
    const baseDetailOptions = subCategory ? detailCategoryOptions[subCategory] || [] : []

    return {
      category: getCategoryOptions('category', categoryOptions, dynamicOptions.category),
      subCategory: getCategoryOptions('subCategory', baseSubOptions, dynamicOptions.subCategory, category),
      detailCategory:
        subCategory && subCategory !== NEW_SUB_CATEGORY_VALUE
          ? getCategoryOptions('detailCategory', baseDetailOptions, dynamicOptions.detailCategory, subCategory)
          : []
    }
  }, [category, subCategory, dynamicOptions, getCategoryOptions, externalCategoryOptionsData])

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
      console.log('최하위 카테고리 handleCategoryChange', type, value, newValue)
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

  return (
    <Grid size={12} container spacing={spacing} sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-end' }}>
      {/* 대분류 */}
      <Grid size={4}>
        <Controller
          name='category'
          control={control}
          render={({ field }) => (
            <SelectTwc
              required
              listData={{
                id: 'category',
                ...(finalLabel && { label: finalLabel }),
                data: categoryOptionsData.category,
                placeholder: labelMode.placeholders[0]
              }}
              value={field.value ?? ''}
              callbackData={data => {
                if (disabled) return
                const selectedValue = data.category || ''

                field.onChange(selectedValue)

                if (selectedValue === NEW_CATEGORY_VALUE) {
                  // 대분류 신규 추가 선택 시 중분류, 소분류 초기화
                  setValue('subCategory', '', { shouldValidate: false })
                  setValue('detailCategory', '', { shouldValidate: false })
                  handleCategoryChange('category', selectedValue, NEW_CATEGORY_VALUE)
                } else if (selectedValue) {
                  setValue('subCategory', '', { shouldValidate: false })
                  setValue('detailCategory', '', { shouldValidate: false })
                  setCategoryType(null)
                } else {
                  // 대분류가 비어있을 때도 하위 분류 초기화
                  setValue('subCategory', '', { shouldValidate: false })
                  setValue('detailCategory', '', { shouldValidate: false })
                  setCategoryType(null)
                }
              }}
              isDisabled={disabled}
            />
          )}
        />
      </Grid>

      {/* 중분류 */}
      <Grid size={4}>
        <Controller
          name='subCategory'
          control={control}
          render={({ field }) => (
            <SelectTwc
              listData={{
                id: 'subCategory',
                data: categoryOptionsData.subCategory,
                placeholder: labelMode.placeholders[1]
              }}
              value={field.value ?? ''}
              callbackData={data => {
                if (disabled) return
                const selectedValue = data.subCategory || ''

                field.onChange(selectedValue)

                if (selectedValue === NEW_SUB_CATEGORY_VALUE) {
                  handleCategoryChange('subCategory', selectedValue, NEW_SUB_CATEGORY_VALUE)
                } else if (selectedValue) {
                  setValue('detailCategory', '', { shouldValidate: false })
                  setCategoryType(null)
                }
              }}
              isDisabled={disabled || !category || category === NEW_CATEGORY_VALUE}
              required
            />
          )}
        />
      </Grid>

      {/* 소분류 */}
      <Grid size={4}>
        <Controller
          name='detailCategory'
          control={control}
          render={({ field }) => (
            <SelectTwc
              listData={{
                id: 'detailCategory',
                data: categoryOptionsData.detailCategory,
                placeholder: labelMode.placeholders[2]
              }}
              value={field.value ?? ''}
              callbackData={data => {
                if (disabled) return
                const selectedValue = data.detailCategory || ''

                field.onChange(selectedValue)

                if (selectedValue === NEW_DETAIL_CATEGORY_VALUE) {
                  setCategoryType('detailCategory')
                  setValue('detailCategory', '', { shouldValidate: false })
                } else if (selectedValue) {
                  setCategoryType(null)
                }
              }}
              isDisabled={
                disabled ||
                !category ||
                category === NEW_CATEGORY_VALUE ||
                !subCategory ||
                subCategory === NEW_SUB_CATEGORY_VALUE
              }
              required
            />
          )}
        />
      </Grid>

      {/* 카테고리 추가 폼 */}
      {showAddForm && categoryType && (
        <CategoryAddForm
          categoryType={categoryType}
          newCategoryInput={newCategoryInput}
          isDuplicateChecked={isDuplicateChecked}
          isDuplicateCheckRequired={isDuplicateCheckRequired}
          onInputChange={handleInputChange}
          onDuplicateCheck={handleDuplicateCheck}
          onAdd={handleAddCategory}
        />
      )}
    </Grid>
  )
}

export default CategorySelect
