import { useEffect } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid2'

import { Switch } from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel'

import CustomTextField from '@/@core/components/mui/TextField'

const CategoryInput = ({
  selectedCategory,
  categories = [],
  categoryName = '',
  onCategoryNameChange,
  categoryDescription = '',
  onCategoryDescriptionChange,
  onCategoriesUpdate,
  disabled = false,
  depth = 1,
  isActive = true,
  onIsActiveChange,
  isUsed = false
}) => {
  // depth에 따른 placeholder 텍스트
  const getPlaceholderByDepth = depth => {
    const placeholders = {
      1: '[대분류] 분류명을 입력하세요.',
      2: '[중분류] 분류명을 입력하세요.',
      3: '[소분류] 분류명을 입력하세요.'
    }

    return placeholders[depth] || '[대분류] 분류명을 입력하세요.'
  }

  // depth에 따른 레이블 텍스트
  const getLabelByDepth = depth => {
    const labels = {
      1: '대분류',
      2: '중분류',
      3: '소분류'
    }

    return labels[depth] || '대분류'
  }

  // depth에 따른 기본 카테고리 이름
  const getDefaultNameByDepth = depth => {
    const defaultNames = {
      1: '[대분류]',
      2: '[중분류]',
      3: '[소분류]'
    }

    return defaultNames[depth] || '[대분류]'
  }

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
    if (selectedCategory && categoryName !== undefined) {
      // 입력값이 비어있으면 기본 이름으로 복원
      const newName = categoryName === '' ? getDefaultNameByDepth(depth) : categoryName

      if (selectedCategory.name !== newName) {
        onCategoriesUpdate?.(selectedCategory.id, { name: newName })
      }
    }
  }, [categoryName, selectedCategory?.id, selectedCategory?.name, onCategoriesUpdate, depth])

  // 분류 설명 변경 시 categories 배열 업데이트
  useEffect(() => {
    if (selectedCategory && categoryDescription !== undefined && selectedCategory.description !== categoryDescription) {
      onCategoriesUpdate?.(selectedCategory.id, { description: categoryDescription })
    }
  }, [categoryDescription, selectedCategory?.id, onCategoriesUpdate])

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
      {!selectedCategory ? (
        // 선택된 카테고리 없을 때
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, height: '100%' }}>
          {/* 브레드크럼 경로 표시 */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <i
              className='tabler-map-pin'
              style={{
                color: 'var(--mui-palette-primary-disabled)',
                fontSize: '20px',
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
              <Typography variant='subtitle2' color='primary.disabled'>
                {getLabelByDepth(depth)}
              </Typography>
            </Box>
          </Box>

          {/* 분류명 입력 */}
          <CustomTextField
            labelText='분류명'
            required
            fullWidth
            value={categoryName}
            onChange={e => onCategoryNameChange?.(e.target.value)}
            maxLength={30}
            sx={{ flexShrink: 0 }}
            placeholder={getPlaceholderByDepth(depth)}
            disabled
          />

          {/* 분류 설명 입력 */}
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <CustomTextField
              labelText='설명'
              fullWidth
              multiline
              value={categoryDescription}
              onChange={e => onCategoryDescriptionChange?.(e.target.value)}
              maxLength={50}
              placeholder='상담 유형 설명을 입력하세요.'
              disabled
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
          <Box>
            <FormControlLabel
              control={<Switch checked={isActive} onChange={e => onIsActiveChange?.(e.target.checked)} />}
              label='사용 여부'
              disabled
            />
          </Box>
        </Box>
      ) : (
        // 선택된 카테고리 있을 때
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, height: '100%' }}>
          {/* 브레드크럼 경로 표시 */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <i
              className='tabler-map-pin'
              style={{
                color: 'var(--mui-palette-primary-main)',
                fontSize: '20px',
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
                const breadcrumb = getCategoryBreadcrumb(selectedCategory.id, categories)

                if (!breadcrumb || breadcrumb.length === 0) return null

                const lastCategoryName = breadcrumb[breadcrumb.length - 1]?.name || ''

                const beforeLastText =
                  breadcrumb.length > 1
                    ? breadcrumb
                        .slice(0, -1)
                        .map(cat => cat.name)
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

          {/* 분류명 입력 */}
          <CustomTextField
            labelText='분류명'
            required
            fullWidth
            value={categoryName}
            onChange={e => onCategoryNameChange?.(e.target.value)}
            maxLength={30}
            sx={{ flexShrink: 0 }}
            placeholder={getPlaceholderByDepth(depth)}
            slotProps={{
              input: {
                readOnly: isUsed
              }
            }}
          />

          {/* 분류 설명 입력 */}
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <CustomTextField
              labelText='설명'
              fullWidth
              multiline
              value={categoryDescription}
              onChange={e => onCategoryDescriptionChange?.(e.target.value)}
              maxLength={50}
              placeholder='상담 유형 설명을 입력하세요.'
              slotProps={{
                input: {
                  readOnly: isUsed
                }
              }}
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
          <Box>
            <FormControlLabel
              control={
                <Switch checked={isActive} onChange={e => onIsActiveChange?.(e.target.checked)} disabled={isUsed} />
              }
              label='사용 여부'
            />
          </Box>
        </Box>
      )}
    </Grid>
  )
}

export default CategoryInput
