import { useState, useEffect } from 'react'

import Grid from '@mui/material/Grid2'
import { RadioGroup, Radio } from '@mui/material'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Button from '@mui/material/Button'

import BaseTitleCard from '@/@brand/components/BaseTitleCard'
import RadioBox from '@/components/forms/RadioBox/RadioBox'
import { BrandCard, BrandCardContent } from '@/@brand/components'
import CustomTextField from '@/@core/components/mui/TextField'
import { CONTENT_WIDTH } from '@brand/config/sizeConfig'

function CounselCategory() {
  const [counselRegistration, setCounselRegistration] = useState('unused')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [categoryName, setCategoryName] = useState('')
  const [categoryDescription, setCategoryDescription] = useState('')
  const [startMessage, setStartMessage] = useState('') // 시작 메시지
  const [openFolders, setOpenFolders] = useState(new Set()) // 기본으로 열려있는 폴더
  const [hoveredItem, setHoveredItem] = useState(null) // 호버된 항목 ID

  // 카테고리 데이터 state
  const [categories, setCategories] = useState([
    {
      id: 'order-delivery',
      name: '주문,배송 문의',
      type: 'parent',
      parent: null, // 최상위 카테고리
      children: [
        { id: 'cancel', name: '취소 문의', type: 'child', parent: 'order-delivery', children: [] },
        { id: 'exchange', name: '교환 문의', type: 'child', parent: 'order-delivery', children: [] },
        { id: 'refund', name: '환불 문의', type: 'child', parent: 'order-delivery', children: [] },
        { id: 'return', name: '반품 문의', type: 'child', parent: 'order-delivery', children: [] }
      ]
    },
    {
      id: 'website',
      name: '홈페이지 문의',
      type: 'parent',
      parent: null,
      children: []
    },
    {
      id: 'contract',
      name: '계약 문의',
      type: 'parent',
      parent: null,
      children: []
    }
  ])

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

  // 카테고리 추가 함수
  const handleAddCategory = (parentId = null) => {
    // 최상위 카테고리 20개 제한 체크
    if (parentId === null && categories.length >= 20) {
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
        const updateCategory = (cats, targetId) => {
          return cats.map(cat => {
            if (cat.id === targetId) {
              const updated = {
                ...cat,
                children: [...(cat.children || []), newCategory]
              }
              // 폴더 열기
              setOpenFolders(prev => new Set([...prev, targetId]))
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
        const updated = updateCategory(prevCategories, parentId)
        // 상태 업데이트 후 새 카테고리 선택
        setTimeout(() => {
          handleCategorySelect(newCategory)
        }, 0)
        return updated
      })
    } else {
      // 최상위 카테고리 추가
      setCategories(prev => {
        const updated = [
          ...prev,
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
      const deleteCategory = (cats, targetId) => {
        return cats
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
      return deleteCategory(prevCategories, categoryId)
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

    // 열려있던 폴더에서도 제거
    setOpenFolders(prev => {
      const newSet = new Set(prev)
      newSet.delete(categoryId)
      return newSet
    })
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
      setCategoryName(category.name)
      setCategoryDescription(category.description || '')
    }
  }

  // 모든 children이 있는 카테고리 ID를 수집하는 함수 (재귀)
  const getAllFolderIds = categoriesList => {
    const folderIds = []
    const collectIds = cats => {
      cats.forEach(cat => {
        if (cat.children && cat.children.length > 0) {
          folderIds.push(cat.id)
          collectIds(cat.children)
        }
      })
    }
    collectIds(categoriesList)
    return folderIds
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

  // 초기 로드 시 모든 폴더를 열어둠
  useEffect(() => {
    const allFolderIds = getAllFolderIds(categories)
    setOpenFolders(new Set(allFolderIds))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // 초기 마운트 시에만 실행

  const toggleFolder = categoryId => {
    setOpenFolders(prev => {
      const newSet = new Set(prev)
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId)
      } else {
        newSet.add(categoryId)
      }
      return newSet
    })
  }

  const isFolderOpen = categoryId => openFolders.has(categoryId)
  const hasChildren = category => category.children && category.children.length > 0
  const hasParent = category => category.parent !== null && category.parent !== undefined

  // 재귀적으로 카테고리를 렌더링하는 컴포넌트
  const CategoryItem = ({ category, level = 0 }) => {
    const isOpen = isFolderOpen(category.id)
    const hasChildrenItems = hasChildren(category)
    const hasParentItem = hasParent(category)

    return (
      <Box>
        <ListItem disablePadding>
          <ListItemButton
            selected={selectedCategory?.id === category.id}
            onMouseEnter={() => setHoveredItem(category.id)}
            onMouseLeave={() => setHoveredItem(null)}
            onClick={() => {
              handleCategorySelect(category)
              // children이 있는 경우 폴더 토글도 함께 실행
              if (hasChildrenItems) {
                toggleFolder(category.id)
              }
            }}
            sx={{
              px: 2,
              pl: 2 + level * 3, // level에 따라 왼쪽 마진 증가
              width: '100%',
              '&.Mui-selected': {
                backgroundColor: 'var(--mui-palette-primary-lighterOpacity)',
                '&:hover': {
                  backgroundColor: 'var(--mui-palette-primary-lighterOpacity)'
                }
              }
            }}
          >
            <ListItemIcon
              sx={{ display: 'flex', gap: 0.5, minWidth: 'auto', mr: 1, ml: '16px' }}
              onClick={e => {
                if (hasChildrenItems) {
                  e.stopPropagation()
                  toggleFolder(category.id)
                }
              }}
            >
              {/* parent가 있으면 chevron-down-left 아이콘 */}
              {hasParentItem && (
                <i
                  className='tabler-chevron-down-left'
                  style={{
                    fontSize: '16px',
                    color: 'var(--mui-palette-secondary-light)'
                  }}
                />
              )}
              {/* children이 있으면 폴더 아이콘 (열림/닫힘 상태에 따라 변경) */}
              {hasChildrenItems && (
                <i
                  className={isOpen ? 'tabler-folder-minus' : 'tabler-folder-plus'}
                  style={{ fontSize: '18px', cursor: 'pointer' }}
                />
              )}
            </ListItemIcon>
            <ListItemText
              primary={
                <Typography
                  sx={{
                    fontSize: '0.8125rem',
                    lineHeight: 1.53846154,
                    fontWeight: selectedCategory?.id === category.id ? 500 : 400,
                    color: 'var(--mui-palette-text-primary) !important',
                    display: 'block'
                  }}
                >
                  {category.name}
                </Typography>
              }
              sx={{ flex: 1 }}
            />
            {/* 추가/삭제 버튼 - 항상 렌더링하되 opacity로 제어 */}
            <Box
              sx={{
                display: 'flex',
                gap: 0.5,
                ml: 1,
                opacity: hoveredItem === category.id ? 1 : 0,
                transition: 'opacity 0.2s',
                pointerEvents: hoveredItem === category.id ? 'auto' : 'none',
                width: '64px',
                flexShrink: 0
              }}
            >
              <IconButton
                size='small'
                sx={{ p: 0.5 }}
                onClick={e => {
                  e.stopPropagation()
                  handleDeleteCategory(category.id)
                }}
              >
                <i className='tabler-trash' style={{ fontSize: '20px' }} />
              </IconButton>
              <IconButton
                size='small'
                sx={{ p: 0.5 }}
                onClick={e => {
                  e.stopPropagation()
                  handleAddCategory(category.id)
                }}
              >
                <i className='tabler-plus' style={{ fontSize: '20px' }} />
              </IconButton>
            </Box>
          </ListItemButton>
        </ListItem>
        {/* 하위 카테고리 재귀 렌더링 */}
        {hasChildrenItems && isOpen && (
          <Box>
            {category.children.map(child => (
              <CategoryItem key={child.id} category={child} level={level + 1} />
            ))}
          </Box>
        )}
      </Box>
    )
  }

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
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden'
                }}
              >
                <Box
                  onClick={() => {
                    handleCategorySelect({
                      id: 'start-message',
                      name: '시작 메시지',
                      startMessage: startMessage
                    })
                  }}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 4,
                    paddingLeft: '24px',
                    flexShrink: 0,
                    cursor: 'pointer',
                    borderBottom: '1px solid var(--mui-palette-divider)',
                    '&:hover': {
                      backgroundColor: 'var(--mui-palette-action-hover)'
                    }
                  }}
                >
                  <Typography variant='body1Medium' fontWeight={600}>
                    시작 메시지
                  </Typography>
                  <IconButton
                    size='small'
                    sx={{ p: '5px' }}
                    disabled={categories.length >= 20}
                    onClick={e => {
                      e.stopPropagation()
                      handleAddCategory(null)
                    }}
                  >
                    <i className='tabler-plus' style={{ fontSize: '20px' }} />
                  </IconButton>
                </Box>
                <Box sx={{ flex: 1, overflowY: 'auto' }}>
                  <List sx={{ p: 0 }}>
                    {categories.map(category => (
                      <CategoryItem key={category.id} category={category} level={0} />
                    ))}
                  </List>
                </Box>
              </Grid>

              {/* 오른쪽 패널: 선택된 카테고리 편집 폼 */}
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
                {selectedCategory?.id === 'start-message' ? (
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
                        onChange={e => setStartMessage(e.target.value)}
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
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
                        {(() => {
                          const breadcrumb = getCategoryBreadcrumb(selectedCategory.id, categories)
                          if (!breadcrumb || breadcrumb.length === 0) return null
                          return breadcrumb.map((cat, index) => (
                            <Box key={cat.id} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <Typography
                                variant='subtitle2'
                                color={index === breadcrumb.length - 1 ? 'primary.main' : 'text.secondary'}
                              >
                                {cat.name}
                              </Typography>
                              {index < breadcrumb.length - 1 && (
                                <Typography variant='subtitle2' color='text.secondary' sx={{ mx: 0.5 }}>
                                  {'/'}
                                </Typography>
                              )}
                            </Box>
                          ))
                        })()}
                      </Box>
                    </Box>
                    <CustomTextField
                      labelText='분류명'
                      required
                      fullWidth
                      value={categoryName}
                      onChange={e => setCategoryName(e.target.value)}
                      maxLength={20}
                      sx={{ flexShrink: 0 }}
                    />
                    {/* 분류 설명 표시 - children이 있는 경우에만 */}
                    {selectedCategory.children && selectedCategory.children.length > 0 && (
                      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                        <CustomTextField
                          labelText='분류 설명'
                          fullWidth
                          multiline
                          value={categoryDescription}
                          onChange={e => setCategoryDescription(e.target.value)}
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
