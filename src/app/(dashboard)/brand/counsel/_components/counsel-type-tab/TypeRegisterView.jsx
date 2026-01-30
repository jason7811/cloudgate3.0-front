'use client'

import { useState, useRef, useEffect } from 'react'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import { Typography, Radio } from '@mui/material'
import Button from '@mui/material/Button'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import { BaseCard, BaseCardContent } from '@/@brand/components'
import StyledRadioBox from '@/components/forms/RadioBox/styled/styledRadioBox'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'
import TitleHeader from '@/components/navigation/TitleHeader/TitleHeader'
import FileUploadWithChip from '@/components/inputs/FileUploadWithChip'
import CounselTreeTab from '../../_components/tree-tab/CounselTreeTab'
import { useCategoryManagement } from '../../_components/tree-tab/useCategoryManagement'
import { mockCounselCategoryResponse } from '@/app/(dashboard)/brand/counsel/_components/shared/mockData'
import { useSearchParams } from 'next/navigation'

function CounselTypeRegisterPage() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')

  const [registrationType, setRegistrationType] = useState('manual')
  const [uploadedFile, setUploadedFile] = useState(null)
  const fileInputRef = useRef(null)

  // 초기 카테고리 데이터 저장
  const initialCategoriesRef = useRef(null)

  // 카테고리 관리 훅 사용 (자동 선택 비활성화)
  const {
    categories,
    selectedCategory,
    categoryName,
    categoryDescription,
    isActive,
    setCategories,
    setCategoryName,
    setCategoryDescription,
    setIsActive,
    handleCategorySelect,
    handleAddCategory,
    handleDeleteCategory,
    handleCategoryUpdate,
    getCategoryDepth
  } = useCategoryManagement([], { autoSelectFirst: false })

  // 기본 카테고리 이름이 있는지 확인하는 함수 (재귀)
  const hasNewCategory = categoriesList => {
    if (!categoriesList || categoriesList.length === 0) return false

    for (const category of categoriesList) {
      // [대분류], [중분류], [소분류] 체크
      if (category.name === '[대분류]' || category.name === '[중분류]' || category.name === '[소분류]') {
        return true
      }

      if (category.children && category.children.length > 0) {
        if (hasNewCategory(category.children)) {
          return true
        }
      }
    }

    return false
  }

  // 데이터 변경사항이 있는지 확인하는 함수
  const hasChanges = () => {
    // 초기 데이터가 없으면 변경사항 없음
    if (!initialCategoriesRef.current || !categories) {
      return false
    }

    // 카테고리 데이터 변경 확인
    const currentData = JSON.stringify(categories)
    const initialData = JSON.stringify(initialCategoriesRef.current)

    return currentData !== initialData
  }

  // 전체 카테고리 데이터를 트리로 구성 (초기 선택 없음)
  useEffect(() => {
    if (brandId) {
      const list = mockCounselCategoryResponse?.[brandId] ?? []

      // counselId를 키로 하는 맵 생성
      const counselMap = new Map()
      list.forEach(item => {
        counselMap.set(item.counselId, item)
      })

      // 전체 카테고리를 트리 구조로 변환하는 재귀 함수
      const buildNodeWithChildren = item => {
        const node = {
          id: `category-${item.counselId}`,
          counselId: item.counselId,
          name: item.counselTitle,
          description: item.description || '',
          type: item.parentCounselId === null ? 'parent' : 'child',
          parent: item.parentCounselId ? `category-${item.parentCounselId}` : null,
          isActive: item.available,
          isUsed: item.isUsed ?? false,
          hasCounselor: item.isLastLevel ?? false,
          children: []
        }

        // 자식이 있으면 재귀적으로 추가
        if (item.childCounselIds && item.childCounselIds.length > 0) {
          item.childCounselIds.forEach(childId => {
            const childItem = counselMap.get(childId)
            if (childItem) {
              node.children.push(buildNodeWithChildren(childItem))
            }
          })
        }

        return node
      }

      // 최상위 카테고리(parentCounselId가 null)만 찾아서 트리 구성
      const rootCategories = list.filter(item => item.parentCounselId === null)
      const fullTree = rootCategories.map(item => buildNodeWithChildren(item))

      setCategories(fullTree)

      // 초기 데이터 저장 (한 번만)
      if (!initialCategoriesRef.current) {
        initialCategoriesRef.current = JSON.parse(JSON.stringify(fullTree))
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandId])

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
        <CounselTreeTab
          categories={categories}
          selectedCategory={selectedCategory}
          categoryName={categoryName}
          categoryDescription={categoryDescription}
          isActive={isActive}
          onCategorySelect={handleCategorySelect}
          onAddCategory={handleAddCategory}
          onDeleteCategory={handleDeleteCategory}
          onCategoryUpdate={handleCategoryUpdate}
          onCategoryNameChange={setCategoryName}
          onCategoryDescriptionChange={setCategoryDescription}
          onIsActiveChange={setIsActive}
          getCategoryDepth={getCategoryDepth}
        />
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
        <Button
          variant='contained'
          color='primary'
          sx={{ width: 'fit-content', alignSelf: 'flex-end' }}
          disabled={registrationType === 'manual' ? !hasChanges() || hasNewCategory(categories || []) : !uploadedFile}
        >
          저장
        </Button>
      </Grid>
    </Grid>
  )
}

export default CounselTypeRegisterPage
