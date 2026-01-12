import Grid from '@mui/material/Grid2'
import { Controller } from 'react-hook-form'
import { SelectTwc } from '@/components/forms/SelectTwc'
import {
  NEW_CATEGORY_VALUE,
  NEW_SUB_CATEGORY_VALUE,
  NEW_DETAIL_CATEGORY_VALUE
} from '@features/brand/ai-service/lib/constants'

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
  categoryOptionsData,
  category,
  subCategory,
  handleCategoryChange,
  setValue,
  setCategoryType,
  disabled = false,
  spacing = 1,
  selectLabelMode = 'aiFaq',
  selectLabel
}) => {
  const labelMode = SelectLabelMode[selectLabelMode] || SelectLabelMode.aiFaq
  const finalLabel = selectLabel || labelMode.label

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
                  handleCategoryChange('category', selectedValue, NEW_CATEGORY_VALUE)
                  // 하위 분류 즉시 초기화
                  setValue('subCategory', '', { shouldValidate: false })
                  setValue('detailCategory', '', { shouldValidate: false })
                } else if (selectedValue) {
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
                  // 소분류 즉시 초기화
                  setValue('detailCategory', '', { shouldValidate: false })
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
    </Grid>
  )
}

export default CategorySelect
