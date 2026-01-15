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
        if (cat.id === id) {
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
    if (selectedCategory && selectedCategory.id !== 'start-message' && categoryName !== undefined) {
      // 인풋이 비어있으면 "새 카테고리"로 설정, 아니면 입력한 값으로 설정
      const newName = categoryName === '' ? '새 카테고리' : categoryName
      if (selectedCategory.name !== newName) {
        onCategoriesUpdate?.(selectedCategory.id, { name: newName })
      }
    }
  }, [categoryName, selectedCategory?.id, selectedCategory?.name, onCategoriesUpdate])

  // 분류 설명 변경 시 categories 배열 업데이트
  useEffect(() => {
    if (
      selectedCategory &&
      selectedCategory.id !== 'start-message' &&
      categoryDescription !== undefined &&
      selectedCategory.description !== categoryDescription
    ) {
      onCategoriesUpdate?.(selectedCategory.id, { description: categoryDescription })
    }
  }, [categoryDescription, selectedCategory?.id, onCategoriesUpdate])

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
      {selectedCategory.id === 'start-message' ? (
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
                gap: 0.5,
                overflow: 'hidden',
                minWidth: 0,
                flex: 1
              }}
            >
              {(() => {
                const breadcrumb = getCategoryBreadcrumb(selectedCategory.id, categories)
                if (!breadcrumb || breadcrumb.length === 0) return null

                // 뎁스가 낮은(앞쪽) 항목부터 우선 표시하고, 뒤쪽이 잘리면 ... 처리
                // 각 항목의 이름은 자르지 않고, 항목 자체를 생략
                const maxVisibleItems = 4 // 최대 표시할 항목 수 (현재 항목 제외)
                const shouldTruncate = breadcrumb.length > maxVisibleItems + 1

                return (
                  <>
                    {/* 앞쪽 항목들 표시 (뎁스가 낮은 항목 우선) */}
                    {breadcrumb
                      .slice(0, shouldTruncate ? maxVisibleItems : -1)
                      .map((cat, index) => (
                        <Box key={cat.id} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                          <Typography variant='subtitle2' color='text.secondary' sx={{ whiteSpace: 'nowrap' }}>
                            {cat.name}
                          </Typography>
                          <Typography variant='subtitle2' color='text.secondary' sx={{ mx: 0.5, flexShrink: 0 }}>
                            {'/'}
                          </Typography>
                        </Box>
                      ))}
                    {/* 뒤쪽 항목이 생략되는 경우 ... 표시 */}
                    {shouldTruncate && (
                      <>
                        <Typography variant='subtitle2' color='text.secondary' sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
                          ...
                        </Typography>
                        <Typography variant='subtitle2' color='text.secondary' sx={{ mx: 0.5, flexShrink: 0 }}>
                          {'/'}
                        </Typography>
                      </>
                    )}
                    {/* 마지막 항목 (현재 선택된 카테고리) */}
                    {breadcrumb.length > 0 && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                        <Typography variant='subtitle2' color='primary.main' sx={{ whiteSpace: 'nowrap' }}>
                          {breadcrumb[breadcrumb.length - 1].name}
                        </Typography>
                      </Box>
                    )}
                  </>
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
