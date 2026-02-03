'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'
import Fade from '@mui/material/Fade'

import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import InfoBox from '@/@brand/components/InfoBox'
import CustomTextField from '@/@core/components/mui/TextField'
import { CategorySelect } from '@components/forms/CategorySelector'
import FaqInputSection from './FaqInputSection'
import { getMakeCategoryNames } from '@/utils/formatters/categoryFormatters'
import api from '@/api/brandApi'
import { FAQ_DIALOG_INFO_BOX_CONTENT } from '@/app/(dashboard)/brand/ai-service/_components/lib/const'
import { faqSchema, DEFAULT_FORM_VALUES } from './const'

const FaqDialog = ({ isOpen, callbackClose, faqData = null, onSave, isReadOnly = false, brandId }) => {
  const isEdit = !!faqData
  const isInitializingRef = useRef(false)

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

  const [categoryOptionsData, setCategoryOptionsData] = useState({
    category: [],
    subCategory: [],
    minorCategory: []
  })

  // 다이얼로그 닫힐 때 즉시 초기화 → 다시 열 때 직전 정보가 잠깐 보이는 현상 방지
  useEffect(() => {
    if (!isOpen) {
      reset(DEFAULT_FORM_VALUES)
      setCategoryOptionsData({ category: [], subCategory: [], minorCategory: [] })
    }
  }, [isOpen, reset])

  // 신규 등록: 다이얼로그 열릴 때 대분류 목록만 로드 (폼/옵션은 닫을 때 이미 초기화됨)
  useEffect(() => {
    if (!isOpen) return
    if (!isEdit) {
      const loadMajorCategories = async () => {
        const res = await api.faqAssistantApi().getAIFaqCategories({ brandId })
        setCategoryOptionsData({ category: res?.data ?? [], subCategory: [], minorCategory: [] })
      }
      loadMajorCategories()
    }
  }, [isOpen, isEdit, brandId])

  // 수정: faqData 기준으로 카테고리 옵션 로드 + 폼 세팅 (대→중→소 순서)
  useEffect(() => {
    if (!isOpen || !isEdit || !faqData || isReadOnly) return

    const run = async () => {
      isInitializingRef.current = true
      const categories = (faqData.categories ?? []).filter(Boolean)
      const major = categories.find(c => c.depth === 1)
      const middle = categories.find(c => c.depth === 2)
      const minor = categories.find(c => c.depth === 3)
      const majorId = major ? String(major.id) : ''
      const middleId = middle ? String(middle.id) : ''
      const minorId = minor ? String(minor.id) : ''

      const majorRes = await api.faqAssistantApi().getAIFaqCategories({ brandId })
      setCategoryOptionsData(prev => ({ ...prev, category: majorRes?.data ?? [] }))
      setValue('category', majorId)

      if (majorId) {
        const middleRes = await api.faqAssistantApi().getAIFaqCategories({ brandId, majorId: Number(majorId) })
        setCategoryOptionsData(prev => ({ ...prev, subCategory: middleRes?.data ?? [] }))
        setValue('subCategory', middleId)
      }
      if (majorId && middleId) {
        const minorRes = await api.faqAssistantApi().getAIFaqCategories({
          brandId,
          majorId: Number(majorId),
          middleId: Number(middleId)
        })
        setCategoryOptionsData(prev => ({ ...prev, minorCategory: minorRes?.data ?? [] }))
        setValue('minorCategory', minorId)
      }

      setValue('question', faqData.question ?? '')
      setValue('answer', faqData.answer ?? '')
      setValue('faqId', faqData.id ?? null)
      isInitializingRef.current = false
    }

    run()
  }, [isOpen, isEdit, faqData, isReadOnly, brandId, setValue])

  // 대분류 변경 시 중분류 옵션 재조회
  useEffect(() => {
    if (isInitializingRef.current || !isOpen || !category || isReadOnly) return
    const majorId = Number(category)
    if (Number.isNaN(majorId)) return

    api
      .faqAssistantApi()
      .getAIFaqCategories({ brandId, majorId })
      .then(res => {
        setCategoryOptionsData(prev => ({ ...prev, subCategory: res?.data ?? [], minorCategory: [] }))
        setValue('subCategory', '')
        setValue('minorCategory', '')
      })
  }, [category, isOpen, isReadOnly, brandId, setValue])

  // 중분류 변경 시 소분류 옵션 재조회
  useEffect(() => {
    if (isInitializingRef.current || !isOpen || !category || !subCategory || isReadOnly) return
    const majorId = Number(category)
    const middleId = Number(subCategory)
    if (Number.isNaN(majorId) || Number.isNaN(middleId)) return

    api
      .faqAssistantApi()
      .getAIFaqCategories({ brandId, majorId, middleId })
      .then(res => {
        setCategoryOptionsData(prev => ({ ...prev, minorCategory: res?.data ?? [] }))
        setValue('minorCategory', '')
      })
  }, [category, subCategory, isOpen, isReadOnly, brandId, setValue])

  const handleClose = useCallback(() => callbackClose?.(), [callbackClose])

  const onSubmit = useCallback(
    data => {
      onSave?.(data)
      handleClose()
    },
    [onSave, handleClose]
  )

  const categories = (faqData?.categories ?? []).filter(Boolean)
  const [majorCategoryName, middleCategoryName, minorCategoryName] = getMakeCategoryNames(categories)

  return (
    <Dialog maxWidth='sm' fullWidth open={isOpen} onClose={handleClose} TransitionComponent={Fade}>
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
              allowNewCategory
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
