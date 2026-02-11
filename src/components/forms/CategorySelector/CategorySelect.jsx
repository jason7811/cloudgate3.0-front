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

// ========== 상수 ==========

const LABEL_MODE = {
  aiFaq: {
    label: '질문 유형',
    placeholders: ['[대분류] 질문 유형', '[중분류] 질문 유형', '[소분류] 질문 유형']
  },
  kakaoCounsel: {
    label: null,
    placeholders: ['대분류', '중분류', '소분류']
  }
}

/** 드롭다운 최대 노출 개수, 그 이상은 스크롤 */
const MENU_VISIBLE_ITEMS = 6
const MENU_ITEM_HEIGHT = 48
const MENU_MAX_HEIGHT = MENU_VISIBLE_ITEMS * MENU_ITEM_HEIGHT

const MENU_PROPS = {
  PaperProps: { sx: { maxHeight: MENU_MAX_HEIGHT }, style: { maxHeight: MENU_MAX_HEIGHT } },
  slotProps: {
    paper: { sx: { maxHeight: MENU_MAX_HEIGHT }, style: { maxHeight: MENU_MAX_HEIGHT } }
  },
  MenuListProps: {
    sx: { maxHeight: MENU_MAX_HEIGHT, overflow: 'auto' },
    style: { maxHeight: MENU_MAX_HEIGHT, overflow: 'auto' }
  }
}

const NEW_OPTION_MAP = {
  category: { id: NEW_CATEGORY_VALUE, name: '대분류 신규 추가' },
  subCategory: { id: NEW_SUB_CATEGORY_VALUE, name: '중분류 신규 추가' },
  detailCategory: { id: NEW_DETAIL_CATEGORY_VALUE, name: '소분류 신규 추가' }
}

// ========== 컴포넌트 ==========

/**
 * 카테고리 선택 (대·중·소분류) + allowNewCategory 시 "신규 추가" 옵션
 */
const CategorySelect = ({
  control,
  setValue,
  disabled = false,
  spacing = 1,
  selectLabelMode = 'aiFaq',
  selectLabel,
  showAddForm = true,
  allowNewCategory = false,
  categoryOptionsData: externalCategoryOptionsData
}) => {
  const labelMode = LABEL_MODE[selectLabelMode] || LABEL_MODE.aiFaq
  const finalLabel = selectLabel ?? labelMode.label

  // --- 폼 값
  const category = useWatch({ control, name: 'category' })
  const subCategory = useWatch({ control, name: 'subCategory' })
  const detailCategory = useWatch({ control, name: 'detailCategory' })

  // --- 신규 추가 관련 상태
  const [newCategoryInput, setNewCategoryInput] = useState('')
  const [categoryType, setCategoryType] = useState(null)
  const [isDuplicateChecked, setIsDuplicateChecked] = useState(false)
  const [dynamicOptions, setDynamicOptions] = useState({
    category: [],
    subCategory: {},
    detailCategory: {}
  })

  // --- 하위 필드 초기화
  const resetChildren = useCallback(
    level => {
      if (level === 'category') {
        setValue('subCategory', '', { shouldValidate: false })
        setValue('detailCategory', '', { shouldValidate: false })
      } else if (level === 'subCategory') {
        setValue('detailCategory', '', { shouldValidate: false })
      }
    },
    [setValue]
  )

  // --- 옵션 목록 생성 (mock 데이터용)
  const getCategoryOptions = useCallback(
    (type, baseOptions, dynamicItems, parentKey = null) => {
      const dynamicList = parentKey ? dynamicItems[parentKey] || [] : dynamicItems
      const filtered = parentKey ? baseOptions.filter(opt => !dynamicList.some(d => d.id === opt.id)) : baseOptions
      if (allowNewCategory) {
        return [NEW_OPTION_MAP[type], ...dynamicList, ...filtered]
      }
      return [...dynamicList, ...filtered]
    },
    [allowNewCategory]
  )

  // --- 표시할 옵션 목록 (외부 데이터 또는 mock)
  const categoryOptionsData = useMemo(() => {
    // [케이스 1] 외부 데이터 있음 (예: FaqDialog)
    if (externalCategoryOptionsData) {
      if (!allowNewCategory) return externalCategoryOptionsData

      const ext = externalCategoryOptionsData
      const cat = Array.isArray(ext.category) ? ext.category : []
      const sub = Array.isArray(ext.subCategory) ? ext.subCategory : []
      const minor = Array.isArray(ext.detailCategory) ? ext.detailCategory : []
      const dynCat = dynamicOptions.category || []
      const dynSub = (category && dynamicOptions.subCategory?.[category]) || []
      const dynMinor = (subCategory && dynamicOptions.detailCategory?.[subCategory]) || []
      const isMajorNew = category && (String(category).startsWith('new_') || dynCat.some(o => o.id === category))
      const isMiddleNew =
        subCategory && (String(subCategory).startsWith('new_') || (dynSub && dynSub.some(o => o.id === subCategory)))

      return {
        category: [NEW_OPTION_MAP.category, ...dynCat, ...cat],
        subCategory: isMajorNew
          ? [NEW_OPTION_MAP.subCategory, ...dynSub]
          : [NEW_OPTION_MAP.subCategory, ...dynSub, ...sub],
        detailCategory:
          isMajorNew || isMiddleNew
            ? [NEW_OPTION_MAP.detailCategory, ...dynMinor]
            : [NEW_OPTION_MAP.detailCategory, ...dynMinor, ...minor]
      }
    }

    // [케이스 2] mock 데이터: 대분류 없음/신규 추가 선택 시
    if (!category || category === NEW_CATEGORY_VALUE) {
      return {
        category: getCategoryOptions('category', categoryOptions, dynamicOptions.category),
        subCategory: [],
        detailCategory: []
      }
    }

    // [케이스 3] mock 데이터: 대·중·소 옵션 구성
    const baseSub = subCategoryOptions[category] || []
    const baseMinor = subCategory ? detailCategoryOptions[subCategory] || [] : []
    return {
      category: getCategoryOptions('category', categoryOptions, dynamicOptions.category),
      subCategory: getCategoryOptions('subCategory', baseSub, dynamicOptions.subCategory, category),
      detailCategory:
        subCategory && subCategory !== NEW_SUB_CATEGORY_VALUE
          ? getCategoryOptions('detailCategory', baseMinor, dynamicOptions.detailCategory, subCategory)
          : []
    }
  }, [category, subCategory, dynamicOptions, getCategoryOptions, externalCategoryOptionsData, allowNewCategory])

  // --- "신규 추가" 선택 시 처리 (같은 값 재선택 = 추가 폼, 다른 값 = 하위 초기화)
  const handleCategoryChange = useCallback(
    (type, value, newValue) => {
      console.log('최하위 카테고리 handleCategoryChange', type, value, newValue)
      if (value === newValue) {
        setCategoryType(type)
        setValue(type, '', { shouldValidate: false })
      } else if (value) {
        setCategoryType(null)
        resetChildren(type)
      }
    },
    [setValue, resetChildren]
  )

  // --- 중복 체크 필요 여부
  const isDuplicateCheckRequired = useMemo(() => {
    if (categoryType === 'subCategory' || categoryType === 'detailCategory') {
      if (category === NEW_CATEGORY_VALUE || dynamicOptions.category.some(o => o.id === category)) return false
    }
    if (categoryType === 'detailCategory') {
      if (
        subCategory === NEW_SUB_CATEGORY_VALUE ||
        dynamicOptions.subCategory[category]?.some(o => o.id === subCategory)
      )
        return false
    }
    return true
  }, [categoryType, category, subCategory, dynamicOptions])

  // --- 신규 카테고리 추가
  const handleAddCategory = useCallback(() => {
    if (!newCategoryInput.trim() || !categoryType) return
    if (isDuplicateCheckRequired && !isDuplicateChecked) return

    const newId = `new_${Date.now()}`
    const newItem = { id: newId, name: newCategoryInput.trim() }

    if (categoryType === 'category') {
      setDynamicOptions(prev => ({ ...prev, category: [newItem] }))
      setValue('category', newId)
      resetChildren('category')
    } else if (categoryType === 'subCategory' && category) {
      setDynamicOptions(prev => ({
        ...prev,
        subCategory: { ...prev.subCategory, [category]: [newItem] }
      }))
      setValue('subCategory', newId)
      resetChildren('subCategory')
    } else if (categoryType === 'detailCategory' && category && subCategory) {
      setDynamicOptions(prev => ({
        ...prev,
        detailCategory: { ...prev.detailCategory, [subCategory]: [newItem] }
      }))
      setValue('detailCategory', newId)
    }

    setNewCategoryInput('')
    setIsDuplicateChecked(false)
    setCategoryType(null)
  }, [
    newCategoryInput,
    categoryType,
    category,
    subCategory,
    isDuplicateCheckRequired,
    isDuplicateChecked,
    setValue,
    resetChildren
  ])

  const handleDuplicateCheck = useCallback(() => {
    if (!newCategoryInput.trim()) return
    // TODO: 실제 중복 체크 API
    console.log('중복 체크', newCategoryInput, categoryType)

    // checkAIFaqDuplicate

    setIsDuplicateChecked(true)
  }, [newCategoryInput, categoryType])

  const handleInputChange = useCallback(e => {
    setNewCategoryInput(e.target.value)
    setIsDuplicateChecked(false)
  }, [])

  // --- Select 공통 설정
  const opts = categoryOptionsData
  const placeholders = labelMode.placeholders

  return (
    <Grid size={12} container spacing={spacing} sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-end' }}>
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
                data: opts.category,
                placeholder: placeholders[0]
              }}
              menuProps={MENU_PROPS}
              value={field.value ?? ''}
              callbackData={data => {
                if (disabled) return
                const v = data.category || ''
                field.onChange(v)
                if (v === NEW_CATEGORY_VALUE) {
                  resetChildren('category')
                  handleCategoryChange('category', v, NEW_CATEGORY_VALUE)
                } else if (v) {
                  resetChildren('category')
                  setCategoryType(null)
                } else {
                  resetChildren('category')
                  setCategoryType(null)
                }
              }}
              isDisabled={disabled}
            />
          )}
        />
      </Grid>

      <Grid size={4}>
        <Controller
          name='subCategory'
          control={control}
          render={({ field }) => (
            <SelectTwc
              required
              listData={{ id: 'subCategory', data: opts.subCategory, placeholder: placeholders[1] }}
              menuProps={MENU_PROPS}
              value={field.value ?? ''}
              callbackData={data => {
                if (disabled) return
                const v = data.subCategory || ''
                field.onChange(v)
                if (v === NEW_SUB_CATEGORY_VALUE) {
                  resetChildren('subCategory')
                  handleCategoryChange('subCategory', v, NEW_SUB_CATEGORY_VALUE)
                } else if (v) {
                  resetChildren('subCategory')
                  setCategoryType(null)
                }
              }}
              isDisabled={disabled || !category || category === NEW_CATEGORY_VALUE}
            />
          )}
        />
      </Grid>

      <Grid size={4}>
        <Controller
          name='detailCategory'
          control={control}
          render={({ field }) => (
            <SelectTwc
              required
              listData={{ id: 'detailCategory', data: opts.detailCategory, placeholder: placeholders[2] }}
              menuProps={MENU_PROPS}
              value={field.value ?? ''}
              callbackData={data => {
                if (disabled) return
                const v = data.detailCategory || ''
                field.onChange(v)
                if (v === NEW_DETAIL_CATEGORY_VALUE) {
                  setCategoryType('detailCategory')
                  setValue('detailCategory', '', { shouldValidate: false })
                } else if (v) {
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
            />
          )}
        />
      </Grid>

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
