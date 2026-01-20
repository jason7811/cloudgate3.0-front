import { useEffect } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid2'

import CustomTextField from '@/@core/components/mui/TextField'

const CategoryInput = ({
  selectedCategory,
  categories = [],
  startMessage = '',
  onStartMessageChange,
  categoryName = '',
  onCategoryNameChange,
  categoryDescription = '',
  onCategoryDescriptionChange,
  onCategoriesUpdate
}) => {
  // 카테고리의 브레드크럼 경로를 찾는 함수 (재귀)
  const getCategoryBreadcrumb = (categoryId, categoriesList) => {
    const findPath = (id, cats, path = []) => {
      for (const cat of cats) {
        if (cat.data.uuid === id || cat.data.id === id) {
          return [...path, cat]
        }
        if (cat.children && cat.children.length > 0) {
          const found = findPath(id, cat.children, [...path, cat])
          if (found) return found
        }
      }
      return null
    }
    return findPath(categoryId, categoriesList)
  }

  // 분류명 변경 시 categories 배열 업데이트
  useEffect(() => {
    if (selectedCategory && selectedCategory.data.uuid !== 'start-message' && categoryName !== undefined) {
      // 인풋이 비어있으면 "새 카테고리"로 설정, 아니면 입력한 값으로 설정
      const newName = categoryName === '' ? '새 카테고리' : categoryName
      if (selectedCategory.data.name !== newName) {
        onCategoriesUpdate?.(selectedCategory.data.uuid || selectedCategory.data.id, {
          ...selectedCategory,
          data: { ...selectedCategory.data, name: newName }
        })
      }
    }
  }, [
    categoryName,
    selectedCategory?.data.uuid,
    selectedCategory?.data.id,
    selectedCategory?.data.name,
    onCategoriesUpdate
  ])

  // 분류 설명 변경 시 categories 배열 업데이트
  useEffect(() => {
    if (
      selectedCategory &&
      selectedCategory.data.uuid !== 'start-message' &&
      categoryDescription !== undefined &&
      selectedCategory.data.categoryDescription !== categoryDescription
    ) {
      onCategoriesUpdate?.(selectedCategory.data.uuid || selectedCategory?.data.id, {
        ...selectedCategory,
        data: { ...selectedCategory.data, categoryDescription: categoryDescription }
      })
    }
  }, [categoryDescription, selectedCategory?.data.uuid, selectedCategory?.data.id, onCategoriesUpdate])

  if (!selectedCategory) {
    return null
  }

  return (
    <Grid
      size={{ xs: 6 }}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        p: 4
      }}
    >
      {/* 시작 메시지인 경우 */}
      {selectedCategory.data.uuid === 'start-message' ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            borderBottom: '1px solid var(--mui-palette-divider)'
          }}
        >
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <CustomTextField
              fullWidth
              multiline
              labelText='시작 메시지'
              value={startMessage}
              onChange={e => onStartMessageChange?.(e.target.value)}
              maxLength={200}
              placeholder='시작 메시지를 입력하세요.'
              sx={{
                flex: 1,
                '& .MuiInputBase-root': {
                  height: '100%',
                  alignItems: 'flex-start'
                },
                '& textarea': {
                  height: '100% !important',
                  overflowY: 'auto !important',
                  resize: 'none'
                }
              }}
            />
          </Box>
        </Box>
      ) : (
        /* 일반 카테고리인 경우 */
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, height: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <i
              className='tabler-map-pin'
              style={{
                color: 'var(--mui-palette-primary-main)',
                fontSize: '20px',
                alignSelf: 'flex-start',
                justifySelf: 'flex-start',
                flexShrink: 0
              }}
            />
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                minWidth: 0,
                flex: 1
              }}
            >
              {(() => {
                const breadcrumb = getCategoryBreadcrumb(
                  selectedCategory.data.uuid || selectedCategory.data.id,
                  categories
                )
                if (!breadcrumb || breadcrumb.length === 0) return null

                // breadcrumb을 문자열로 합치기
                const lastCategoryName = breadcrumb[breadcrumb.length - 1]?.data.name || ''
                const beforeLastText =
                  breadcrumb.length > 1
                    ? breadcrumb
                        .slice(0, -1)
                        .map(cat => cat.data.name)
                        .join(' / ') + ' / '
                    : ''

                return (
                  <Typography
                    variant='subtitle2'
                    color='text.secondary'
                    sx={{ wordBreak: 'break-all', overflowWrap: 'anywhere' }}
                  >
                    {beforeLastText}
                    <Box component='span' sx={{ color: 'primary.main' }}>
                      {lastCategoryName}
                    </Box>
                  </Typography>
                )
              })()}
            </Box>
          </Box>
          <CustomTextField
            labelText='분류명'
            required
            fullWidth
            value={categoryName}
            onChange={e => onCategoryNameChange?.(e.target.value)}
            maxLength={20}
            sx={{ flexShrink: 0 }}
            placeholder='분류명을 입력하세요.'
          />
          {/* 분류 설명 표시 - children이 있는 경우에만 */}
          {selectedCategory.children && selectedCategory.children.length > 0 && (
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <CustomTextField
                labelText='분류 설명'
                fullWidth
                multiline
                value={categoryDescription}
                onChange={e => onCategoryDescriptionChange?.(e.target.value)}
                maxLength={200}
                placeholder='상담 분류에 대한 설명을 입력하세요.'
                sx={{
                  flex: 1,
                  '& .MuiInputBase-root': {
                    height: '100%',
                    alignItems: 'flex-start'
                  },
                  '& textarea': {
                    height: '100% !important',
                    overflowY: 'auto !important',
                    resize: 'none'
                  }
                }}
              />
            </Box>
          )}
        </Box>
      )}
    </Grid>
  )
}

export default CategoryInput
