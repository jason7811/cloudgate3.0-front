'use client'

import { useRef, useState, useCallback, useMemo, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

/* MUI Components */
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'
import DialogActions from '@mui/material/DialogActions'
import Fade from '@mui/material/Fade'

/* Custom Components */
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import InfoBox from '@/@brand/components/InfoBox'
import { CategorySelect } from '@components/forms/CategorySelector'
import FaqInputSection from './FaqInputSection'
import CustomTextField from '@/@core/components/mui/TextField'
import { getCategoryNames, getMakeCategoryNames } from '@/utils/formatters/categoryFormatters'

/* brand API Imports */
import api from '@/api/brandApi'

/* Constants */
import { FAQ_DIALOG_INFO_BOX_CONTENT } from '@/app/(dashboard)/brand/ai-service/_components/lib/const'
import { faqSchema, DEFAULT_FORM_VALUES } from './const'

const FaqDialog = ({ isOpen, callbackClose, faqData = null, onSave, isReadOnly = false, brandId }) => {
  const isEdit = !!faqData
  const isInitializingRef = useRef(false)

  // useFaqForm 로직 통합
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
  // const minorCategory = watch('minorCategory')

  const [categoryOptionsData, setCategoryOptionsData] = useState({
    category: [],
    subCategory: [],
    minorCategory: []
  })

  // 폼 초기화
  const initializeForm = useCallback(
    (data = null) => {
      const categories = data?.categories ?? []
      const [majorCategoryName, middleCategoryName, minorCategoryName] = getMakeCategoryNames(categories)

      const majorCategory = categories.find(c => c.depth === 1)
      const middleCategory = categories.find(c => c.depth === 2)
      const minorCategory = categories.find(c => c.depth === 3)

      const majorId = majorCategory ? String(majorCategory.id) : ''
      const middleId = middleCategory ? String(middleCategory.id) : ''
      const minorId = minorCategory ? String(minorCategory.id) : ''

      reset({
        category: majorId,
        subCategory: middleId,
        minorCategory: minorId,

        majorCategoryName,
        middleCategoryName,
        minorCategoryName,

        question: data?.question || '',
        answer: data?.answer || '',
        faqId: data?.id || null
      })
    },
    [reset]
  )

  // 다이얼로그가 열릴 때 폼 초기화
  useEffect(() => {
    if (!isOpen) return
    if (!isEdit) {
      reset(DEFAULT_FORM_VALUES)
      setCategoryOptionsData({ category: [], subCategory: [], minorCategory: [] })
    }
  }, [isOpen, isEdit, reset])

  /* ------------------------------
   * 수정 화면: 카테고리 옵션 → 폼 초기화 순서 보장
   * ------------------------------ */
  useEffect(() => {
    if (!isOpen || !isEdit || !faqData || isReadOnly) return

    const initEditForm = async () => {
      isInitializingRef.current = true

      const categories = faqData.categories ?? []

      const majorCategory = categories.find(c => c.depth === 1)
      const middleCategory = categories.find(c => c.depth === 2)
      const minorCategory = categories.find(c => c.depth === 3)

      const majorId = majorCategory ? String(majorCategory.id) : ''
      const middleId = middleCategory ? String(middleCategory.id) : ''
      const minorId = minorCategory ? String(minorCategory.id) : ''

      // console.log('majorId =>', majorId, 'middleId =>', middleId, 'minorId =>', minorId)

      // 1️⃣ 대분류
      const majorRes = await api.faqAssistantApi().getAIFaqCategories({ brandId })
      setCategoryOptionsData(prev => ({ ...prev, category: majorRes?.data ?? [] }))
      setValue('category', majorId)

      // 2️⃣ 중분류
      if (majorId) {
        const middleRes = await api.faqAssistantApi().getAIFaqCategories({ brandId, majorId: Number(majorId) })
        setCategoryOptionsData(prev => ({ ...prev, subCategory: middleRes?.data ?? [] }))
        setValue('subCategory', middleId)
      }

      // 3️⃣ 소분류
      if (majorId && middleId) {
        const minorRes = await api.faqAssistantApi().getAIFaqCategories({
          brandId,
          majorId: Number(majorId),
          middleId: Number(middleId)
        })
        setCategoryOptionsData(prev => ({ ...prev, minorCategory: minorRes?.data ?? [] }))
        setValue('minorCategory', minorId)
      }

      // 4️⃣ 나머지 필드
      setValue('question', faqData.question)
      setValue('answer', faqData.answer)
      setValue('faqId', faqData.id)

      isInitializingRef.current = false
    }

    initEditForm()
  }, [isOpen, isEdit, faqData, isReadOnly, brandId, setValue])

  /* ------------------------------
   * 대분류 선택 시 중분류 조회
   * ------------------------------ */
  useEffect(() => {
    if (isInitializingRef.current) return
    if (!isOpen || !category || isReadOnly) return

    const majorId = Number(category)
    if (Number.isNaN(majorId)) return

    api
      .faqAssistantApi()
      .getAIFaqCategories({ brandId, majorId })
      .then(res => {
        setCategoryOptionsData(prev => ({
          ...prev,
          subCategory: res?.data ?? [],
          minorCategory: []
        }))
        setValue('subCategory', '')
        setValue('minorCategory', '')
      })
  }, [category, isOpen, isReadOnly, brandId, setValue])

  /* ------------------------------
   * 중분류 선택 시 소분류 조회
   * ------------------------------ */
  useEffect(() => {
    if (isInitializingRef.current) return
    if (!isOpen || !category || !subCategory || isReadOnly) return

    const majorId = Number(category)
    const middleId = Number(subCategory)
    if (Number.isNaN(majorId) || Number.isNaN(middleId)) return

    api
      .faqAssistantApi()
      .getAIFaqCategories({ brandId, majorId, middleId })
      .then(res => {
        setCategoryOptionsData(prev => ({
          ...prev,
          minorCategory: res?.data ?? []
        }))
        setValue('minorCategory', '')
      })
  }, [category, subCategory, isOpen, isReadOnly, brandId, setValue])

  // Dialog 닫을 때 폼 초기화
  const handleClose = useCallback(() => {
    callbackClose?.()
  }, [callbackClose])

  // 등록/수정 핸들러
  const onSubmit = useCallback(
    data => {
      // console.log('등록/수정 핸들러  저장  data 부모로 넘기는 데이터 ==>', data)
      onSave?.(data)
      handleClose()
    },
    [onSave, handleClose]
  )

  const categories = faqData?.categories ?? []
  const [majorCategoryName, middleCategoryName, minorCategoryName] = getMakeCategoryNames(categories)

  // console.log('#### 최상위에서 현재 전달해준 데이터 faqData ==', faqData)
  // console.log('최상위에서 현재 가지고 있는 categoryOptionsData ==', categoryOptionsData)

  return (
    <Dialog
      maxWidth='sm' // 650px
      fullWidth
      open={isOpen}
      onClose={handleClose}
      TransitionComponent={Fade}
    >
      <CustomDialogTitle title={isEdit ? 'FAQ 수정' : 'FAQ 등록'} />

      <DialogContent sx={{ px: 11, pb: 6, textAlign: 'left' }}>
        <Grid container spacing={4} sx={{ display: 'flex', flexDirection: 'column' }}>
          {!isReadOnly && (
            <InfoBox
              width='full'
              title='FAQ 등록 안내'
              icon='tabler-info-circle'
              content={FAQ_DIALOG_INFO_BOX_CONTENT}
            />
          )}

          {!isReadOnly ? (
            <CategorySelect
              control={control}
              setValue={setValue}
              categoryOptionsData={categoryOptionsData}
              showAddForm={true}
              disabled={isReadOnly}
            />
          ) : (
            <Grid
              size={12}
              container
              spacing={2}
              sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-end' }}
            >
              <Grid size={4}>
                <CustomTextField
                  required
                  value={majorCategoryName}
                  labelText='대분류'
                  inputProps={{ readOnly: true }}
                />
              </Grid>
              <Grid size={4}>
                <CustomTextField
                  required
                  value={middleCategoryName}
                  labelText='중분류'
                  inputProps={{ readOnly: true }}
                />
              </Grid>
              <Grid size={4}>
                <CustomTextField
                  required
                  value={minorCategoryName}
                  labelText='소분류'
                  inputProps={{ readOnly: true }}
                />
              </Grid>
            </Grid>
          )}

          <FaqInputSection control={control} errors={errors} readOnly={isReadOnly} />
        </Grid>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', px: 11, pb: 6, textAlign: 'center' }}>
        <Button variant='tonal' color='secondary' onClick={handleClose}>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={isReadOnly ? handleClose : handleSubmit(onSubmit)}>
          {isReadOnly ? '확인' : isEdit ? '수정' : '등록'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default FaqDialog
