import { useState, useEffect } from 'react'

import Grid from '@mui/material/Grid2'
import { RadioGroup, Radio } from '@mui/material'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'

import BaseTitleCard from '@/@brand/components/BaseTitleCard'
import RadioBox from '@/components/forms/RadioBox/RadioBox'
import { BrandCard, BrandCardContent } from '@/@brand/components'
import { CONTENT_WIDTH } from '@brand/config/sizeConfig'
import { CategoryTreeView } from '@/components/display/CategoryTree'
import CategoryInput from './CategoryInput'

function CounselCategory() {
  const [counselRegistration, setCounselRegistration] = useState('unused')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [categoryName, setCategoryName] = useState('')
  const [categoryDescription, setCategoryDescription] = useState('')
  const [startMessage, setStartMessage] = useState('') // 시작 메시지

  // 카테고리 데이터 state
  const [categories, setCategories] = useState()

  // 카테고리 찾기 헬퍼 함수 (재귀)
  const findCategoryById = (categoriesList, id) => {
    for (const category of categoriesList) {
      if (category.id === id) {
        return { category, parentList: categoriesList }
      }
      if (category.children && category.children.length > 0) {
        const found = findCategoryById(category.children, id)
        if (found) return found
      }
    }
    return null
  }

  // 카테고리 업데이트 핸들러
  const handleCategoryUpdate = (categoryId, updates) => {
    setCategories(prevCategories => {
      const cats = prevCategories || []
      const updateCategory = (catsList, targetId) => {
        return catsList.map(cat => {
          if (cat.id === targetId) {
            return {
              ...cat,
              ...updates
            }
          }
          if (cat.children && cat.children.length > 0) {
            return {
              ...cat,
              children: updateCategory(cat.children, targetId)
            }
          }
          return cat
        })
      }
      return updateCategory(cats, categoryId)
    })
    // selectedCategory도 업데이트
    if (selectedCategory?.id === categoryId) {
      setSelectedCategory(prev => ({
        ...prev,
        ...updates
      }))
    }
  }

  // 카테고리 추가 함수
  const handleAddCategory = (parentId = null) => {
    // 최상위 카테고리 20개 제한 체크
    if (parentId === null && (categories?.length || 0) >= 20) {
      return
    }

    const newId = `category-${Date.now()}`
    const newCategory = {
      id: newId,
      name: '새 카테고리',
      type: parentId ? 'child' : 'parent',
      parent: parentId,
      children: []
    }

    if (parentId) {
      // 하위 카테고리 추가
      setCategories(prevCategories => {
        const cats = prevCategories || []
        const updateCategory = (catsList, targetId) => {
          return catsList.map(cat => {
            if (cat.id === targetId) {
              const updated = {
                ...cat,
                children: [...(cat.children || []), newCategory]
              }
              return updated
            }
            if (cat.children && cat.children.length > 0) {
              return {
                ...cat,
                children: updateCategory(cat.children, targetId)
              }
            }
            return cat
          })
        }
        const updated = updateCategory(cats, parentId)
        // 상태 업데이트 후 새 카테고리 선택
        setTimeout(() => {
          handleCategorySelect(newCategory)
        }, 0)
        return updated
      })
    } else {
      // 최상위 카테고리 추가
      setCategories(prev => {
        const prevCategories = prev || []
        const updated = [
          ...prevCategories,
          {
            ...newCategory,
            type: 'parent',
            parent: null
          }
        ]
        // 상태 업데이트 후 새 카테고리 선택
        setTimeout(() => {
          handleCategorySelect(newCategory)
        }, 0)
        return updated
      })
    }
  }

  // 카테고리 삭제 함수
  const handleDeleteCategory = categoryId => {
    setCategories(prevCategories => {
      const cats = prevCategories || []
      const deleteCategory = (catsList, targetId) => {
        return catsList
          .filter(cat => cat.id !== targetId)
          .map(cat => {
            if (cat.children && cat.children.length > 0) {
              return {
                ...cat,
                children: deleteCategory(cat.children, targetId)
              }
            }
            return cat
          })
      }
      return deleteCategory(cats, categoryId)
    })

    // 삭제된 카테고리가 선택되어 있으면 시작 메시지로 자동 선택
    if (selectedCategory?.id === categoryId) {
      const startMessageCategory = {
        id: 'start-message',
        name: '시작 메시지',
        startMessage: startMessage
      }
      handleCategorySelect(startMessageCategory)
    }
  }

  const handleSave = () => {
    console.log('저장')
  }

  const handleCategorySelect = category => {
    setSelectedCategory(category)
    if (category.id === 'start-message') {
      // 시작 메시지인 경우
      setStartMessage(category.startMessage || '')
    } else {
      // 일반 카테고리인 경우
      // 새 카테고리인 경우 입력창은 비워둠
      if (category.name === '새 카테고리') {
        setCategoryName('')
        setCategoryDescription('')
      } else {
        setCategoryName(category.name)
        setCategoryDescription(category.description || '')
      }
    }
  }

  // 초기 로드 시 시작 메시지 자동 선택
  useEffect(() => {
    if (!selectedCategory) {
      const startMessageCategory = {
        id: 'start-message',
        name: '시작 메시지',
        startMessage: startMessage
      }
      setSelectedCategory(startMessageCategory)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // 초기 마운트 시에만 실행

  return (
    <Grid container direction='column' spacing={6}>
      <BaseTitleCard title='상담 분류 사용 유무' onSave={handleSave} showSaveButton={false}>
        <Grid size={{ xs: 12 }}>
          <RadioGroup
            name='counsel-category-use-group'
            value={counselRegistration}
            onChange={e => setCounselRegistration(e.target.value)}
            sx={{ display: 'block' }}
          >
            <Grid container columnSpacing={'24px'} rowSpacing={6}>
              <Grid size={{ xs: 12 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                <RadioBox
                  value='unused'
                  label='사용 안 함'
                  caption="상담 분류 기능을 사용하지 않음 (생성된 상담 분류는 '사용함'으로 변경 시 사용 가능)"
                  control={<Radio />}
                />
              </Grid>
              <Grid size={{ xs: 12 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                <RadioBox
                  value='used'
                  label='사용함'
                  caption='상담 분류는 최대 50개, 하위 분류는 최대 10개까지 등록 가능'
                  control={<Radio />}
                />
              </Grid>
            </Grid>
          </RadioGroup>
        </Grid>
      </BaseTitleCard>
      {counselRegistration === 'used' && (
        <BrandCard sx={{ height: '580px' }}>
          <BrandCardContent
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
                  categories={categories || []}
                  selectedCategory={selectedCategory}
                  onCategorySelect={handleCategorySelect}
                  onAddCategory={handleAddCategory}
                  onDeleteCategory={handleDeleteCategory}
                  headerTitle='시작 메시지'
                  onHeaderClick={() => {
                    handleCategorySelect({
                      id: 'start-message',
                      name: '시작 메시지',
                      startMessage: startMessage
                    })
                  }}
                  headerAction={
                    <IconButton
                      size='small'
                      sx={{ p: '5px' }}
                      disabled={(categories?.length || 0) >= 20}
                      onClick={e => {
                        e.stopPropagation()
                        handleAddCategory(null)
                      }}
                    >
                      <i className='tabler-plus' style={{ fontSize: '20px' }} />
                    </IconButton>
                  }
                />
              </Grid>

              {/* 오른쪽 패널: 선택된 카테고리 편집 폼 */}
              <CategoryInput
                selectedCategory={selectedCategory}
                categories={categories || []}
                startMessage={startMessage}
                onStartMessageChange={setStartMessage}
                categoryName={categoryName}
                onCategoryNameChange={setCategoryName}
                categoryDescription={categoryDescription}
                onCategoryDescriptionChange={setCategoryDescription}
                onCategoriesUpdate={handleCategoryUpdate}
              />
            </Grid>
          </BrandCardContent>
        </BrandCard>
      )}
      <Box sx={{ display: 'flex', width: CONTENT_WIDTH, justifyContent: 'flex-end' }}>
        <Button variant='contained' color='primary' disabled={counselRegistration === 'unused'}>
          저장
        </Button>
      </Box>
    </Grid>
  )
}

export default CounselCategory
