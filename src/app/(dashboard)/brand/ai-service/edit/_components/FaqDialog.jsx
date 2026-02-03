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
import { getMakeCategoryPath } from '@/utils/formatters/categoryFormatters'
import api from '@/api/brandApi'
import { FAQ_DIALOG_INFO_BOX_CONTENT } from '@/app/(dashboard)/brand/ai-service/_components/lib/const'
import { faqSchema, DEFAULT_FORM_VALUES } from './const'

/** 1: 미사용 FAQ 수정 | 2: 등록(카테고리만 세팅, 나머지 빈 값) | 3: 사용중 어시스턴트 FAQ 상세(읽기 전용) */
const MODE = { EDIT: 'edit', REGISTER: 'register', DETAIL: 'detail' }

const DIALOG_TITLE = { [MODE.EDIT]: 'FAQ 수정', [MODE.REGISTER]: 'FAQ 등록', [MODE.DETAIL]: 'FAQ 상세' }

const FaqDialog = ({ isOpen, callbackClose, faqData = null, onSave, isReadOnly = false, brandId }) => {
  const mode = isReadOnly ? MODE.DETAIL : faqData ? MODE.EDIT : MODE.REGISTER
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

  // 등록: 열릴 때 대분류 목록만 로드 (폼/옵션은 닫을 때 이미 초기화됨)
  useEffect(() => {
    if (!isOpen) return
    if (mode === MODE.REGISTER) {
      const loadMajorCategories = async () => {
        const res = await api.faqAssistantApi().getAIFaqCategories({ brandId })
        setCategoryOptionsData({ category: res?.data ?? [], subCategory: [], minorCategory: [] })
      }
      loadMajorCategories()
    }
  }, [isOpen, mode, brandId])

  // 수정 / 상세: faqData 기준으로 카테고리 옵션 로드 + 폼 세팅 (대→중→소 순서)
  useEffect(() => {
    if (!isOpen || !faqData || (mode !== MODE.EDIT && mode !== MODE.DETAIL)) return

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
  }, [isOpen, mode, faqData, brandId, setValue])

  // 대분류 변경 시 중분류 옵션 재조회 (상세 모드에서는 조회 안 함)
  useEffect(() => {
    if (isInitializingRef.current || !isOpen || !category || mode === MODE.DETAIL) return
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
  }, [category, isOpen, mode, brandId, setValue])

  // 중분류 변경 시 소분류 옵션 재조회
  useEffect(() => {
    if (isInitializingRef.current || !isOpen || !category || !subCategory || mode === MODE.DETAIL) return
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
  }, [category, subCategory, isOpen, mode, brandId, setValue])

  const handleClose = useCallback(() => callbackClose?.(), [callbackClose])

  const onSubmit = useCallback(
    data => {
      onSave?.(data)
      handleClose()
    },
    [onSave, handleClose]
  )

  const categories = (faqData?.categories ?? []).filter(Boolean)
  const categoryPath = getMakeCategoryPath(categories)

  const isDetail = mode === MODE.DETAIL

  return (
    <Dialog maxWidth='sm' fullWidth open={isOpen} onClose={handleClose} TransitionComponent={Fade}>
      <CustomDialogTitle title={DIALOG_TITLE[mode]} />
      <DialogContent sx={{ px: 11, pb: 6, textAlign: 'left' }}>
        <Grid container spacing={4} sx={{ display: 'flex', flexDirection: 'column' }}>
          {!isDetail && (
            <InfoBox
              width='full'
              title='FAQ 등록 안내'
              icon='tabler-info-circle'
              content={FAQ_DIALOG_INFO_BOX_CONTENT}
            />
          )}

          {!isDetail ? (
            <CategorySelect
              control={control}
              setValue={setValue}
              categoryOptionsData={categoryOptionsData}
              allowNewCategory
              disabled={isDetail}
            />
          ) : (
            <Grid size={12}>
              <CustomTextField
                required
                value={categoryPath}
                labelText='질문 유형'
                inputProps={{ readOnly: true }}
                fullWidth
              />
            </Grid>
          )}

          <FaqInputSection control={control} errors={errors} readOnly={isDetail} />
        </Grid>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', px: 11, pb: 6, textAlign: 'center' }}>
        <Button variant='tonal' color='secondary' onClick={handleClose}>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={isDetail ? handleClose : handleSubmit(onSubmit)}>
          {isDetail ? '확인' : mode === MODE.EDIT ? '수정' : '등록'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default FaqDialog
