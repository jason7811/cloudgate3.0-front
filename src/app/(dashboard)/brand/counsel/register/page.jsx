'use client'

import { useState, useEffect, useRef } from 'react'

import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'

import { Typography, Radio } from '@mui/material'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import RadioGroup from '@mui/material/RadioGroup'

import FormControlLabel from '@mui/material/FormControlLabel'

import Switch from '@mui/material/Switch'

import { BaseCard, BaseCardContent } from '@/@brand/components'
import StyledRadioBox from '@/components/forms/RadioBox/styled/styledRadioBox'
import { CategoryTreeView } from '@/components/display/CategoryTree'
import CategoryInput from './_view/CategoryInput'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'
import TitleHeader from '@/components/navigation/TitleHeader/TitleHeader'
import FileUploadWithChip from '@/components/inputs/FileUploadWithChip'

function CounselRegisterPage() {
  const [registrationType, setRegistrationType] = useState('manual')

  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [categoryName, setCategoryName] = useState('')
  const [categoryDescription, setCategoryDescription] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [uploadedFile, setUploadedFile] = useState(null)
  const fileInputRef = useRef(null)

  // 파일 업로드 핸들러
  const handleFileChange = event => {
    const file = event.target.files?.[0]

    if (file) {
      // .xlsx 파일 검증
      if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls') && !file.name.endsWith('.csv')) {
        alert('엑셀 파일(.xlsx, .xls, .csv)만 업로드 가능합니다.')

        // 파일 입력 초기화
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }

        return
      }

      setUploadedFile(file)
    }
  }

  // 파일 삭제 핸들러
  const handleRemoveFile = () => {
    setUploadedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // depth에 따른 카테고리 이름 가져오기
  const getCategoryNameByDepth = depth => {
    const depthNames = {
      1: '[대분류]',
      2: '[중분류]',
      3: '[소분류]'
    }

    return depthNames[depth] || '[대분류]'
  }

  // 카테고리의 depth 계산하기
  const getCategoryDepth = (categoryId, categoriesList) => {
    const findDepth = (id, cats, currentDepth = 1) => {
      for (const cat of cats) {
        if (cat.id === id) {
          return currentDepth
        }

        if (cat.children && cat.children.length > 0) {
          const found = findDepth(id, cat.children, currentDepth + 1)

          if (found) return found
        }
      }

      return null
    }

    return findDepth(categoryId, categoriesList)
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

  // 카테고리 선택 핸들러
  const handleCategorySelect = category => {
    setSelectedCategory(category)

    // 새 카테고리인 경우 입력창은 비워둠
    const isNewCategory = category.name === '[대분류]' || category.name === '[중분류]' || category.name === '[소분류]'

    if (isNewCategory) {
      setCategoryName('')
      setCategoryDescription('')
      setIsActive(true)
    } else {
      setCategoryName(category.name)
      setCategoryDescription(category.description || '')
      setIsActive(category.isActive !== undefined ? category.isActive : true)
    }
  }

  // 카테고리 추가 함수
  const handleAddCategory = (parentId = null) => {
    // depth 체크 - parentId가 있으면 부모의 depth 확인
    if (parentId) {
      const parentDepth = getCategoryDepth(parentId, categories)

      // 3단계 제한 - 부모가 3단계면 더 이상 추가 불가
      if (parentDepth >= 3) {
        return
      }
    }

    const newId = `category-${Date.now()}`

    // depth 계산
    const depth = parentId ? getCategoryDepth(parentId, categories) + 1 : 1

    const newCategory = {
      id: newId,
      name: getCategoryNameByDepth(depth),
      type: parentId ? 'child' : 'parent',
      parent: parentId,
      children: [],
      isActive: true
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

    // 삭제된 카테고리가 선택되어 있으면 선택 해제
    if (selectedCategory?.id === categoryId) {
      setSelectedCategory(null)
    }
  }

  // 카테고리가 추가되고 선택된 카테고리가 없으면 첫 번째 분류 선택
  useEffect(() => {
    if (categories && categories.length > 0 && !selectedCategory) {
      handleCategorySelect(categories[0])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories])

  // isActive 변경 시 categories 배열 업데이트
  useEffect(() => {
    if (selectedCategory && isActive !== undefined && selectedCategory.isActive !== isActive) {
      handleCategoryUpdate(selectedCategory.id, { isActive })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, selectedCategory?.id])

  return (
    <Grid container direction='column' rowSpacing={6}>
      <Grid size={12}>
        <TitleHeader
          title='상담 유형 등록'
          subtitle='채팅 채널 상담에 대한 상담 분류를 등록/관리할 수 있습니다.'
          tooltipContent='상담 유형 등록 시 중복 등록이 가능하며, 상담 유형 삭제는 후처리 단계에서 사용한 적 없는 상담 유형만 가능합니다.'
        />
      </Grid>
      <Grid size={12}>
        <BaseCard>
          <BaseCardContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <Typography variant='h6'>등록 방식</Typography>
              <RadioGroup
                name='registration-type-group'
                value={registrationType}
                onChange={e => setRegistrationType(e.target.value)}
                sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}
              >
                {/* 개별 등록 옵션 */}
                <StyledRadioBox
                  checked={registrationType === 'manual'}
                  padding='24px'
                  onClick={() => setRegistrationType('manual')}
                  sx={{ cursor: 'pointer' }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, width: '100%' }}>
                    <Radio value='manual' checked={registrationType === 'manual'} onClick={e => e.stopPropagation()} />
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography variant='body1Medium' color='text.primary'>
                        개별 등록
                      </Typography>
                      <Typography variant='body2' color='text.subtitle'>
                        상담 유형 구조를 확인하여 필요한 항목을 직접 선택해 등록할 수 있습니다.
                      </Typography>
                    </Box>
                  </Box>
                </StyledRadioBox>

                {/* 대량 등록 옵션 */}
                <StyledRadioBox
                  checked={registrationType === 'bulk'}
                  padding='24px'
                  onClick={() => setRegistrationType('bulk')}
                  sx={{ cursor: 'pointer' }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, width: '100%' }}>
                    <Radio value='bulk' checked={registrationType === 'bulk'} onClick={e => e.stopPropagation()} />
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography variant='body1Medium' color='text.primary'>
                        대량 등록
                      </Typography>
                      <Typography variant='body2' color='text.subtitle'>
                        액셀 파일을 업로드하여 여러 상담 유형을 일괄 등록할 수 있습니다.
                      </Typography>
                    </Box>
                  </Box>
                </StyledRadioBox>
              </RadioGroup>
            </Box>
          </BaseCardContent>
        </BaseCard>
      </Grid>
      {registrationType === 'manual' && (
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
                  onCategorySelect={handleCategorySelect}
                  onAddCategory={handleAddCategory}
                  onDeleteCategory={handleDeleteCategory}
                  headerTitle='대분류 추가'
                  headerAction={
                    <IconButton
                      size='small'
                      sx={{ p: '5px' }}
                      onClick={e => {
                        e.stopPropagation()
                        handleAddCategory(null)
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
              <CategoryInput
                selectedCategory={selectedCategory}
                categories={categories}
                categoryName={categoryName}
                onCategoryNameChange={setCategoryName}
                categoryDescription={categoryDescription}
                onCategoryDescriptionChange={setCategoryDescription}
                onCategoriesUpdate={handleCategoryUpdate}
                depth={selectedCategory ? getCategoryDepth(selectedCategory.id, categories) : 1}
                isActive={isActive}
                onIsActiveChange={setIsActive}
              />
            </Grid>
          </BaseCardContent>
        </BaseCard>
      )}
      {registrationType === 'bulk' && (
        <Grid size={12}>
          <BaseCard>
            <BaseCardContent>
              <Grid container rowSpacing={6}>
                <Grid container columnSpacing={4}>
                  <Grid size={12}>
                    <Typography variant='body1Medium' color='text.primary'>
                      엑셀 파일 등록 <span style={{ color: 'var(--mui-palette-error-main)' }}>*</span>
                    </Typography>
                  </Grid>
                  {/* 샘플 다운로드 */}
                  <Grid size={12} sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                    <Button variant='tonal' color='success' onClick={() => {}} size='small'>
                      샘플 다운로드
                    </Button>
                    <Typography variant='body2' color='text.secondary'>
                      엑셀 파일을 다운로드하여 발송 대상 정보를 작성합니다.
                    </Typography>
                  </Grid>
                  <Grid size={12} sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                    <FileUploadWithChip
                      accept='.xlsx,.xls,.csv'
                      uploadedFile={uploadedFile}
                      fileInputRef={fileInputRef}
                      onFileChange={handleFileChange}
                      onRemoveFile={handleRemoveFile}
                      useBytesToMB={false}
                      noContentlabel='엑셀 파일을 업로드해주세요.'
                    />
                  </Grid>
                </Grid>
                <Grid size={12}>
                  <FormControlLabel
                    control={<Switch checked={isActive} onChange={e => setIsActive(e.target.checked)} />}
                    label='사용 여부'
                  />
                </Grid>
              </Grid>
            </BaseCardContent>
          </BaseCard>
        </Grid>
      )}
      <Grid size={12} sx={{ width: CONTENT_WIDTH, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant='contained' color='primary' sx={{ width: 'fit-content', alignSelf: 'flex-end' }}>
          저장
        </Button>
      </Grid>
    </Grid>
  )
}

export default CounselRegisterPage
