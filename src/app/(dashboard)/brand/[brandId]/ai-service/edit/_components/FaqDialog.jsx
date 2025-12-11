'use client'

import { useCallback, useState, useEffect, useMemo } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'
import DialogActions from '@mui/material/DialogActions'
import Fade from '@mui/material/Fade'
import Typography from '@mui/material/Typography'
import CustomDialogTitle from '@/components/BaseDialog/CustomDialogTitle'
import { useAlert } from '@/components/AlertTwc'
import CustomTextField from '@core/components/mui/TextField'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { SelectTwc } from '@/components/SelectTwc'
import { categoryOptions, subCategoryOptions, detailCategoryOptions } from '@features/brand/ai-service/lib/categoryData'
import InfoBox from '@/@brand/components/InfoBox'
import { FAQ_DIALOG_INFO_BOX_CONTENT } from '@features/brand/ai-service/lib/constants'

// FAQ 검증 스키마
const faqSchema = yup.object().shape({
  category: yup.string().required('대분류를 선택해주세요.'),
  subCategory: yup.string().required('중분류를 선택해주세요.'),
  detailCategory: yup.string().required('소분류를 선택해주세요.'),
  question: yup.string().required('질문을 입력해주세요.'),
  answer: yup.string().required('답변을 입력해주세요.')
})

// "신규 추가" 옵션 값
const NEW_CATEGORY_VALUE = '__NEW_CATEGORY__'
const NEW_SUB_CATEGORY_VALUE = '__NEW_SUB_CATEGORY__'
const NEW_DETAIL_CATEGORY_VALUE = '__NEW_DETAIL_CATEGORY__'

const FaqDialog = ({ isOpen, callbackClose, faqData = null, onSave }) => {
  const isEdit = !!faqData

  const [newCategoryInput, setNewCategoryInput] = useState('')
  const [categoryType, setCategoryType] = useState(null)
  const [isDuplicateChecked, setIsDuplicateChecked] = useState(false)
  const [dynamicOptions, setDynamicOptions] = useState({
    category: [],
    subCategory: {},
    detailCategory: {}
  })

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      category: '',
      subCategory: '',
      detailCategory: '',
      question: '',
      answer: ''
    },
    mode: 'onChange',
    resolver: yupResolver(faqSchema)
  })

  const category = watch('category')
  const subCategory = watch('subCategory')
  const detailCategory = watch('detailCategory')

  const { open, handleClose: originalHandleClose } = useAlert(null, {
    isOpen,
    callbackEvent: callbackClose
  })

  // 초기화 함수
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
      setNewCategoryInput('')
      setCategoryType(null)
      setIsDuplicateChecked(false)
      setDynamicOptions({
        category: [],
        subCategory: {},
        detailCategory: {}
      })
    },
    [reset]
  )

  // 카테고리 변경 처리 (공통)
  const handleCategoryChange = useCallback(
    (type, value, newValue) => {
      if (value === newValue) {
        setCategoryType(type)
        setValue(type, '')
      } else if (value) {
        setCategoryType(null)
        // 하위 카테고리 초기화
        if (type === 'category') {
          setValue('subCategory', '')
          setValue('detailCategory', '')
        } else if (type === 'subCategory') {
          setValue('detailCategory', '')
        }
      }
    },
    [setValue]
  )

  // Dialog 닫을 때 폼 초기화
  const handleClose = useCallback(
    (event, reason) => {
      initializeForm()
      originalHandleClose(event, reason)
    },
    [initializeForm, originalHandleClose]
  )

  // 다이얼로그가 열릴 때 faqData에 따라 폼 초기화
  useEffect(() => {
    if (open) {
      initializeForm(faqData)
    }
  }, [open, faqData, initializeForm])

  // 중복 체크 핸들러
  const handleDuplicateCheck = () => {
    if (!newCategoryInput.trim()) {
      return
    }
    // TODO: 실제 중복 체크 API 호출
    console.log('중복 체크', newCategoryInput, categoryType)
    setIsDuplicateChecked(true)
  }

  // 분류 추가 핸들러
  const handleAddCategory = () => {
    if (!newCategoryInput.trim() || !isDuplicateChecked || !categoryType) {
      return
    }

    const newId = `new_${Date.now()}`
    const newItem = { id: newId, name: newCategoryInput.trim() }

    if (categoryType === 'category') {
      // 기존 동적 대분류 항목 제거 후 새 항목만 추가
      setDynamicOptions(prev => ({
        ...prev,
        category: [newItem]
      }))
      setValue('category', newId)
    } else if (categoryType === 'subCategory' && category) {
      // 해당 대분류의 기존 동적 중분류 항목 제거 후 새 항목만 추가
      setDynamicOptions(prev => ({
        ...prev,
        subCategory: {
          ...prev.subCategory,
          [category]: [newItem]
        }
      }))
      setValue('subCategory', newId)
    } else if (categoryType === 'detailCategory' && category && subCategory) {
      // 해당 중분류의 기존 동적 소분류 항목 제거 후 새 항목만 추가
      setDynamicOptions(prev => ({
        ...prev,
        detailCategory: {
          ...prev.detailCategory,
          [subCategory]: [newItem]
        }
      }))
      setValue('detailCategory', newId)
    }

    // 초기화
    setNewCategoryInput('')
    setIsDuplicateChecked(false)
    setCategoryType(null)
  }

  // 등록/수정 핸들러
  const onSubmit = data => {
    console.log('저장', data)
    onSave?.(data)
    handleClose()
  }

  // 분류 옵션 생성 함수 (공통)
  const getCategoryOptions = useCallback((type, baseOptions, dynamicItems, parentKey = null) => {
    const newOptionMap = {
      category: { id: NEW_CATEGORY_VALUE, name: '대분류 신규 추가' },
      subCategory: { id: NEW_SUB_CATEGORY_VALUE, name: '중분류 신규 추가' },
      detailCategory: { id: NEW_DETAIL_CATEGORY_VALUE, name: '소분류 신규 추가' }
    }

    const newOption = newOptionMap[type]
    const dynamicList = parentKey ? dynamicItems[parentKey] || [] : dynamicItems

    // 기존 옵션 필터링 (동적 항목과 중복 제외)
    const filteredBaseOptions = parentKey
      ? baseOptions.filter(opt => !dynamicList.some(dyn => dyn.id === opt.id))
      : baseOptions

    return [newOption, ...dynamicList, ...filteredBaseOptions]
  }, [])

  // 현재 가능한 분류 옵션들 (통합)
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

  // 분류 타입 라벨
  const categoryTypeLabel = useMemo(() => {
    const labelMap = {
      category: '대',
      subCategory: '중',
      detailCategory: '소'
    }
    return labelMap[categoryType] || ''
  }, [categoryType])

  return (
    <>
      <Dialog
        maxWidth={false}
        open={open}
        onClose={handleClose}
        disableEnforceFocus
        TransitionComponent={Fade}
        PaperProps={{
          sx: {
            width: '650px',
            maxWidth: '650px'
          }
        }}
      >
        <CustomDialogTitle title={isEdit ? 'FAQ 수정' : 'FAQ 등록'} />
        <DialogContent sx={{ px: 11, pb: 6, textAlign: 'left' }}>
          <Grid container spacing={4} sx={{ display: 'flex', flexDirection: 'column' }}>
            <InfoBox
              width='full'
              title='FAQ 등록 안내'
              icon='tabler-info-circle'
              content={FAQ_DIALOG_INFO_BOX_CONTENT}
            />
            <Grid
              size={12}
              container
              spacing={1}
              sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-end' }}
            >
              {/* 대분류 */}
              <Grid size={4}>
                <Controller
                  name='category'
                  control={control}
                  render={({ field }) => {
                    return (
                      <SelectTwc
                        required
                        listData={{
                          id: 'category',
                          label: '질문 유형',
                          data: categoryOptionsData.category,
                          placeholder: '[대분류] 질문 유형'
                        }}
                        value={field.value || ''}
                        callbackData={data => {
                          const selectedValue = data.category || ''
                          field.onChange(selectedValue)
                          if (selectedValue === NEW_CATEGORY_VALUE) {
                            handleCategoryChange('category', selectedValue, NEW_CATEGORY_VALUE)
                          } else if (selectedValue) {
                            setValue('subCategory', '')
                            setValue('detailCategory', '')
                            setCategoryType(null)
                          }
                        }}
                      />
                    )
                  }}
                />
              </Grid>

              {/* 중분류 */}
              <Grid size={4}>
                <Controller
                  name='subCategory'
                  control={control}
                  render={({ field }) => {
                    return (
                      <SelectTwc
                        listData={{
                          id: 'subCategory',
                          data: categoryOptionsData.subCategory,
                          placeholder: '[중분류] 질문 유형'
                        }}
                        value={field.value || ''}
                        callbackData={data => {
                          const selectedValue = data.subCategory || ''
                          field.onChange(selectedValue)
                          if (selectedValue === NEW_SUB_CATEGORY_VALUE) {
                            handleCategoryChange('subCategory', selectedValue, NEW_SUB_CATEGORY_VALUE)
                          } else if (selectedValue) {
                            setValue('detailCategory', '')
                            setCategoryType(null)
                          }
                        }}
                        isDisabled={!category || category === NEW_CATEGORY_VALUE}
                        required
                      />
                    )
                  }}
                />
              </Grid>

              {/* 소분류 */}
              <Grid size={4}>
                <Controller
                  name='detailCategory'
                  control={control}
                  render={({ field }) => {
                    return (
                      <SelectTwc
                        listData={{
                          id: 'detailCategory',
                          data: categoryOptionsData.detailCategory,
                          placeholder: '[소분류] 질문 유형'
                        }}
                        value={field.value ?? ''}
                        callbackData={data => {
                          const selectedValue = data.detailCategory || ''
                          field.onChange(selectedValue)
                          if (selectedValue === NEW_DETAIL_CATEGORY_VALUE) {
                            setCategoryType('detailCategory')
                            setValue('detailCategory', '')
                          } else if (selectedValue) {
                            setCategoryType(null)
                          }
                        }}
                        isDisabled={
                          !category ||
                          category === NEW_CATEGORY_VALUE ||
                          !subCategory ||
                          subCategory === NEW_SUB_CATEGORY_VALUE
                        }
                        required
                      />
                    )
                  }}
                />
              </Grid>
            </Grid>

            {/* 분류 추가 영역 */}
            {categoryType && (
              <Grid size={12} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Grid size={12} sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
                  <Grid size='grow'>
                    <CustomTextField
                      fullWidth
                      required
                      labelText={`${categoryTypeLabel}분류 추가`}
                      value={newCategoryInput}
                      maxLength={30}
                      inputProps={{ maxLength: 30 }}
                      onChange={e => {
                        setNewCategoryInput(e.target.value)
                        setIsDuplicateChecked(false)
                      }}
                      placeholder='분류명을 입력하세요.'
                      disabled={!categoryType}
                    />
                  </Grid>
                  <Grid size='auto'>
                    <Button
                      variant='outlined'
                      color='secondary'
                      onClick={handleDuplicateCheck}
                      disabled={!newCategoryInput.trim() || isDuplicateChecked}
                    >
                      중복체크
                    </Button>
                  </Grid>
                  <Grid size='auto'>
                    <Button
                      variant='tonal'
                      color='primary'
                      onClick={handleAddCategory}
                      disabled={!newCategoryInput.trim() || !isDuplicateChecked}
                    >
                      추가
                    </Button>
                  </Grid>
                </Grid>
              </Grid>
            )}

            {/* 질문 */}
            <Grid size={12}>
              <Controller
                name='question'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    labelText='질문'
                    required
                    value={field.value || ''}
                    placeholder='질문을 입력하세요.'
                    error={Boolean(errors.question)}
                    {...(errors.question && { helperText: errors.question.message })}
                    multiline
                    maxLength={100}
                    inputProps={{ maxLength: 100 }}
                  />
                )}
              />
            </Grid>

            {/* 답변 */}
            <Grid size={12} sx={{ flex: 1, display: 'flex', flexDirection: 'column', height: '170px' }}>
              <Controller
                name='answer'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    labelText='답변'
                    required
                    value={field.value || ''}
                    placeholder='답변을 입력하세요.'
                    error={Boolean(errors.answer)}
                    {...(errors.answer && { helperText: errors.answer.message })}
                    multiline
                    maxLength={1000}
                    inputProps={{ maxLength: 1000 }}
                    sx={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      '& .MuiInputBase-root': {
                        flex: 1,
                        display: 'flex',
                        height: '150px'
                      },
                      '& .MuiInputBase-input': {
                        flex: 1,
                        minHeight: '150px',
                        height: '100%',
                        overflow: 'auto !important'
                      }
                    }}
                  />
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'center', px: 11, pb: 6, textAlign: 'center' }}>
          <Button variant='tonal' color='secondary' onClick={handleClose}>
            취소
          </Button>
          <Button variant='contained' color='primary' onClick={handleSubmit(onSubmit)}>
            {isEdit ? '수정' : '등록'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default FaqDialog
