'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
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
  // const detailCategory = watch('detailCategory')

  const [categoryOptionsData, setCategoryOptionsData] = useState({
    category: [],
    subCategory: [],
    detailCategory: []
  })

  // 폼 초기화
  const initializeForm = useCallback(
    (data = null) => {
      const categories = data?.categories ?? []
      const [categoryName, subCategoryName, detailCategoryName] = getMakeCategoryNames(categories)

      reset({
        category: data?.category || '',
        subCategory: data?.subCategory || '',
        detailCategory: data?.detailCategory || '',

        categoryName,
        subCategoryName,
        detailCategoryName,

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
    }
  }, [isOpen, isEdit, reset])

  /* ------------------------------
   * 수정 화면: 카테고리 옵션 → 폼 초기화 순서 보장
   * ------------------------------ */
  useEffect(() => {
    if (!isOpen || !isEdit || !faqData || isReadOnly) return

    const initEditForm = async () => {
      /**
       * ✅ 중요 포인트
       * 1. 카테고리 옵션을 먼저 모두 로딩
       * 2. 그 다음 reset() 실행
       * → 그래야 Select가 선택값을 정상 인식
       */
      const majorId = faqData.category ? Number(faqData.category) : undefined
      const middleId = faqData.subCategory ? Number(faqData.subCategory) : undefined

      const [majorRes, middleRes, detailRes] = await Promise.all([
        api.faqAssistantApi().getAIFaqCategories({ brandId }),
        majorId ? api.faqAssistantApi().getAIFaqCategories({ brandId, majorId }) : Promise.resolve({ data: [] }),
        majorId && middleId
          ? api.faqAssistantApi().getAIFaqCategories({
              brandId,
              majorId,
              middleId
            })
          : Promise.resolve({ data: [] })
      ])

      setCategoryOptionsData({
        category: majorRes?.data ?? [],
        subCategory: middleRes?.data ?? [],
        detailCategory: detailRes?.data ?? []
      })

      // ⚠️ 옵션 세팅 이후에만 reset
      initializeForm(faqData)
    }

    initEditForm()
  }, [isOpen, isEdit, faqData, isReadOnly, brandId, initializeForm])

  /* ------------------------------
   * 대분류 선택 시 중분류 조회
   * ------------------------------ */
  useEffect(() => {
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
          detailCategory: []
        }))
        setValue('subCategory', '')
        setValue('detailCategory', '')
      })
  }, [category, isOpen, isReadOnly, brandId, setValue])

  /* ------------------------------
   * 중분류 선택 시 소분류 조회
   * ------------------------------ */
  useEffect(() => {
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
          detailCategory: res?.data ?? []
        }))
        setValue('detailCategory', '')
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
  const [categoryName, subCategoryName, detailCategoryName] = getMakeCategoryNames(categories)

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
                <CustomTextField required value={categoryName} labelText='대분류' inputProps={{ readOnly: true }} />
              </Grid>
              <Grid size={4}>
                <CustomTextField required value={subCategoryName} labelText='중분류' inputProps={{ readOnly: true }} />
              </Grid>
              <Grid size={4}>
                <CustomTextField
                  required
                  value={detailCategoryName}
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
