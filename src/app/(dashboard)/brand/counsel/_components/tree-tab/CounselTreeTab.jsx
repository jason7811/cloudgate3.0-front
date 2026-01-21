'use client'

import Grid from '@mui/material/Grid2'
import IconButton from '@mui/material/IconButton'

import { BaseCard, BaseCardContent } from '@/@brand/components'
import { CategoryTreeView } from '@/components/display/CategoryTree'
import CategoryInput from './CategoryInput'

/**
 * 상담 유형 카테고리 트리 UI 컴포넌트
 * register와 edit 페이지에서 공통으로 사용
 */
function CounselTreeTab({
  categories,
  selectedCategory,
  categoryName,
  categoryDescription,
  isActive,
  onCategorySelect,
  onAddCategory,
  onDeleteCategory,
  onCategoryUpdate,
  onCategoryNameChange,
  onCategoryDescriptionChange,
  onIsActiveChange,
  getCategoryDepth
}) {
  return (
    <BaseCard sx={{ height: '580px' }}>
      <BaseCardContent
        sx={{
          p: 0,
          height: '100%',
          '&:last-child': {
            paddingBottom: 0
          }
        }}
      >
        <Grid container sx={{ height: '100%' }}>
          {/* 왼쪽 패널: 카테고리 트리 뷰 */}
          <Grid
            size={{ xs: 6 }}
            sx={{
              borderRight: '1px solid var(--mui-palette-divider)',
              height: '100%'
            }}
          >
            <CategoryTreeView
              categories={categories}
              selectedCategory={selectedCategory}
              onCategorySelect={onCategorySelect}
              onAddCategory={onAddCategory}
              onDeleteCategory={onDeleteCategory}
              headerTitle='대분류 추가'
              categoryName='상담 유형이'
              headerAction={
                <IconButton
                  size='small'
                  sx={{ p: '5px' }}
                  onClick={e => {
                    e.stopPropagation()
                    onAddCategory(null)
                  }}
                >
                  <i className='tabler-plus' style={{ fontSize: '20px' }} />
                </IconButton>
              }
              showActionButtons={true}
              maxDepth={3}
              showDepthPrefix={true}
            />
          </Grid>
          {/* 오른쪽 패널: 카테고리 입력 폼 */}
          <CategoryInput
            selectedCategory={selectedCategory}
            categories={categories}
            categoryName={categoryName}
            onCategoryNameChange={onCategoryNameChange}
            categoryDescription={categoryDescription}
            onCategoryDescriptionChange={onCategoryDescriptionChange}
            onCategoriesUpdate={onCategoryUpdate}
            depth={selectedCategory ? getCategoryDepth(selectedCategory.id, categories) : 1}
            isActive={isActive}
            onIsActiveChange={onIsActiveChange}
            isUsed={selectedCategory?.isUsed ?? false}
          />
        </Grid>
      </BaseCardContent>
    </BaseCard>
  )
}

export default CounselTreeTab
