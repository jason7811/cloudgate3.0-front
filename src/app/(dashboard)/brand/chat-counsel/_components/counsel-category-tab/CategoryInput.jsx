import { useState, useRef } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid2'

import CustomTextField from '@/@core/components/mui/TextField'
import { AlertTwc } from '@/components/dialog/AlertTwc'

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
  // Alert 관련 state 및 함수
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState({
    title: '',
    message: '',
    process: '',
    callback: null,
    useCancel: false
  })

  const isChangedCategoryName = useRef(false)

  const changeCategoryName = e => {
    const categoryName = e.target.value
    if (!isChangedCategoryName.current) {
      setAlertMessage({
        title: '',
        message:
          '분류명 수정 또는 삭제 시\n상담 진행 중인 상담사 화면의 새로고침이 필요하며,\n상담 통계의 집계 정보도 함께 변경됩니다.',
        useCancel: true,
        callback: () => {
          isChangedCategoryName.current = true
          setAlertOpen(false)
          onCategoryNameChange?.(categoryName)
          const newName = categoryName
          if (selectedCategory.data.name !== newName) {
            onCategoriesUpdate?.(selectedCategory.data.uuid || selectedCategory.data.id, {
              ...selectedCategory,
              data: { ...selectedCategory.data, name: newName }
            })
          }
        }
      })
      setAlertOpen(true)
    } else {
      isChangedCategoryName.current = true
      onCategoryNameChange?.(categoryName)
      const newName = categoryName
      if (selectedCategory.data.name !== newName) {
        onCategoriesUpdate?.(selectedCategory.data.uuid || selectedCategory.data.id, {
          ...selectedCategory,
          data: { ...selectedCategory.data, name: newName }
        })
      }
    }
  }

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
      <AlertTwc
        title={alertMessage.title}
        message={alertMessage.message}
        isOpen={alertOpen}
        useCancel={alertMessage.useCancel !== undefined ? alertMessage.useCancel : true}
        setButton={{
          name: '확인',
          color: 'primary'
        }}
        callbackAlertEvent={event => {
          if (event !== 'cancel' && alertMessage.callback) {
            alertMessage.callback()
          } else {
            setAlertOpen(false)
          }
        }}
      />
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
              inputProps={{ maxLength: 200 }}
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
                const lastIndex = breadcrumb.length - 1
                const lastCategoryName = breadcrumb[breadcrumb.length - 1]?.name || ''

                const beforeLastText =
                  breadcrumb.length > 0
                    ? breadcrumb.map(cat => {
                        return !cat.data.isNew ? cat.data.name : '새 카테고리'
                      })
                    : ''

                return (
                  <Typography
                    variant='subtitle2'
                    color='text.secondary'
                    sx={{ wordBreak: 'break-all', overflowWrap: 'anywhere' }}
                  >
                    {beforeLastText.map((text, index) => {
                      return index === lastIndex ? (
                        <Box component='span' sx={{ color: 'primary.main' }} key={index}>
                          &nbsp;{text}
                        </Box>
                      ) : (
                        <span key={index}>&nbsp;{text}&nbsp;/</span>
                      )
                    })}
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
            onChange={changeCategoryName}
            maxLength={20}
            inputProps={{ maxLength: 20 }}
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
                onChange={e => {
                  const newCategoryDescription = e.target.value
                  onCategoryDescriptionChange?.(newCategoryDescription)
                  if (selectedCategory.data.categoryDescription !== newCategoryDescription) {
                    onCategoriesUpdate?.(selectedCategory.data.uuid || selectedCategory?.data.id, {
                      ...selectedCategory,
                      data: { ...selectedCategory.data, categoryDescription: newCategoryDescription }
                    })
                  }
                }}
                maxLength={200}
                inputProps={{ maxLength: 200 }}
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
