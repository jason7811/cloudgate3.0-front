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
  const detailCategory = watch('detailCategory')

  // 폼 초기화
  const initializeForm = useCallback(
    (data = null) => {
      const categories = data?.categories ?? []
      const [categoryName, subCategoryName, detailCategoryName] = getMakeCategoryNames(categories)

      const initialValues = {
        // ID 값 (셀렉트 박스용)
        category: data?.category || '',
        subCategory: data?.subCategory || '',
        detailCategory: data?.detailCategory || '',

        // 표시용 이름 (readOnly 모드)
        categoryName,
        subCategoryName,
        detailCategoryName,

        question: data?.question || '',
        answer: data?.answer || '',
        faqId: data?.id || null
      }

      reset(initialValues)
    },
    [reset]
  )

  // 다이얼로그가 열릴 때 폼 초기화
  useEffect(() => {
    if (isOpen) {
      initializeForm(faqData)
    }
  }, [isOpen, faqData, initializeForm])

  // 카테고리 이름 배열 가져오기 (읽기 전용 모드용)
  // const [categoryName, subCategoryName, detailCategoryName] = getCategoryNames(category, subCategory, detailCategory)

  const categories = faqData?.categories ?? []

  // console.log('최상위에서 현재 전달해준 데이터 33333 faqData ==', faqData)
  // console.log('최상위에서 현재 가지고 있는 33333 categories ==', categories)

  const [categoryName, subCategoryName, detailCategoryName] = getMakeCategoryNames(categories)
  console.log(
    '@@@ categoryName, subCategoryName, detailCategoryName',
    categoryName,
    subCategoryName,
    detailCategoryName
  )

  const [categoryOptionsData, setCategoryOptionsData] = useState({
    category: [],
    subCategory: [],
    detailCategory: []
  })

  console.log('#### 최상위에서 현재 전달해준 데이터 faqData ==', faqData)
  // console.log('최상위에서 현재 가지고 있는 categoryOptionsData ==', categoryOptionsData)

  // 오픈할때 대분류 카테고리 조회
  useEffect(() => {
    if (!isOpen || isReadOnly) return

    api
      .faqAssistantApi()
      .getAIFaqCategories({
        brandId: brandId,
        sendData: {}
      })
      .then(res => {
        const list = res?.data ?? []
        setCategoryOptionsData({
          category: list,
          subCategory: [],
          detailCategory: []
        })
      })
  }, [isOpen, isReadOnly])

  // 대분류 선택 시: 중분류 조회
  useEffect(() => {
    if (!category || isReadOnly) return

    api
      .faqAssistantApi()
      .getAIFaqCategories({
        brandId: brandId,
        sendData: {
          majorId: Number(category)
        }
      })
      .then(res => {
        const list = res?.data ?? []
        setCategoryOptionsData(prev => ({
          ...prev,
          subCategory: list,
          detailCategory: []
        }))

        setValue('subCategory', '')
        setValue('detailCategory', '')
      })
  }, [category, isReadOnly, setValue])

  // 중분류 선택 시: 소분류 조회
  useEffect(() => {
    if (!category || !subCategory || isReadOnly) return

    api
      .faqAssistantApi()
      .getAIFaqCategories({
        brandId: brandId,
        sendData: {
          majorId: Number(category),
          middleId: Number(subCategory)
        }
      })
      .then(res => {
        const list = res?.data ?? []
        setCategoryOptionsData(prev => ({
          ...prev,
          detailCategory: list
        }))

        setValue('detailCategory', '')
      })
  }, [subCategory, category, isReadOnly, setValue])

  // 수정 화면(isEdit) 진입 시 초기 카테고리 로딩 (중요)
  useEffect(() => {
    if (!isEdit || !faqData || isReadOnly) return

    const initCategories = async () => {
      const majors = await api.faqAssistantApi().getAIFaqCategories({ brandId: brandId, sendData: {} })
      const middles = await api.faqAssistantApi().getAIFaqCategories({
        brandId: brandId,
        sendData: { majorId: faqData.category }
      })
      const details = await api.faqAssistantApi().getAIFaqCategories({
        brandId: brandId,
        sendData: {
          majorId: faqData.category,
          middleId: faqData.subCategory
        }
      })

      setCategoryOptionsData({
        category: majors?.data ?? [],
        subCategory: middles?.data ?? [],
        detailCategory: details?.data ?? []
      })
    }

    initCategories()
  }, [isEdit, faqData, isReadOnly])

  // Dialog 닫을 때 폼 초기화
  const handleClose = useCallback(
    (event, reason) => {
      callbackClose?.()
    },
    [callbackClose]
  )

  // 직접 닫기 함수 (버튼 클릭 등)
  const handleDirectClose = useCallback(() => {
    callbackClose?.()
  }, [callbackClose])

  // 등록/수정 핸들러
  const onSubmit = useCallback(
    data => {
      console.log('등록/수정 핸들러  저장  data 부모로 넘기는 데이터 ==>', data)
      onSave?.(data)
      handleDirectClose()
    },
    [onSave, handleDirectClose]
  )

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
        <Button variant='tonal' color='secondary' onClick={handleDirectClose}>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={isReadOnly ? handleDirectClose : handleSubmit(onSubmit)}>
          {isReadOnly ? '확인' : isEdit ? '수정' : '등록'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default FaqDialog
