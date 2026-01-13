'use client'

import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import { CATEGORY_TYPE_LABELS } from '../../../app/(dashboard)/brand/[brandId]/ai-service/edit/_components/const'

/**
 * 분류 추가 폼 컴포넌트
 */
const CategoryAddForm = ({
  categoryType,
  newCategoryInput,
  isDuplicateChecked,
  isDuplicateCheckRequired,
  onInputChange,
  onDuplicateCheck,
  onAdd
}) => {
  const categoryTypeLabel = CATEGORY_TYPE_LABELS[categoryType] || ''

  return (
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
            onChange={onInputChange}
            placeholder='분류명을 입력하세요.'
            disabled={!categoryType}
          />
        </Grid>
        {isDuplicateCheckRequired && (
          <Grid size='auto'>
            <Button
              variant='outlined'
              color='secondary'
              onClick={onDuplicateCheck}
              disabled={!newCategoryInput.trim() || isDuplicateChecked}
            >
              중복체크
            </Button>
          </Grid>
        )}
        <Grid size='auto'>
          <Button
            variant='tonal'
            color='primary'
            onClick={onAdd}
            disabled={!newCategoryInput.trim() || (isDuplicateCheckRequired && !isDuplicateChecked)}
          >
            추가
          </Button>
        </Grid>
      </Grid>
    </Grid>
  )
}

export default CategoryAddForm
