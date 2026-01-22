'use client'

import { useEffect, useRef } from 'react'
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'
import TitleHeader from '@/components/navigation/TitleHeader/TitleHeader'
import { mockCounselCategoryResponse } from '@/app/(dashboard)/brand/counsel/_components/shared/mockData'
import { useSearchParams } from 'next/navigation'
import CounselTreeTab from '../../_components/tree-tab/CounselTreeTab'
import { useCategoryManagement } from '../../_components/tree-tab/useCategoryManagement'

function CounselTypeEditPage() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const counselId = searchParams.get('counselId')

  // 초기 카테고리 데이터 저장
  const initialCategoriesRef = useRef(null)

  // 카테고리 관리 훅 사용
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
  } = useCategoryManagement([])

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

  // 전체 카테고리 데이터를 트리로 구성하고, counselId에 해당하는 항목 선택
  useEffect(() => {
    if (brandId && counselId) {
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

      // counselId에 해당하는 노드를 찾아서 선택
      const findNodeById = (nodes, targetCounselId) => {
        for (const node of nodes) {
          if (node.counselId === Number(targetCounselId)) {
            return node
          }
          if (node.children && node.children.length > 0) {
            const found = findNodeById(node.children, targetCounselId)
            if (found) return found
          }
        }
        return null
      }

      const targetNode = findNodeById(fullTree, counselId)
      if (targetNode) {
        handleCategorySelect(targetNode)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandId, counselId])

  return (
    <Grid container direction='column' rowSpacing={6}>
      <Grid size={12}>
        <TitleHeader
          title='상담 유형 수정'
          subtitle='채팅 채널 상담에 대한 상담 분류를 수정/관리할 수 있습니다.'
          tooltipContent='상담 유형 수정 시 중복 등록이 가능하며, 상담 유형 삭제는 후처리 단계에서 사용한 적 없는 상담 유형만 가능합니다.'
        />
      </Grid>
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
      <Grid size={12} sx={{ width: CONTENT_WIDTH, display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant='contained'
          color='primary'
          sx={{ width: 'fit-content', alignSelf: 'flex-end' }}
          disabled={!hasChanges() || hasNewCategory(categories || [])}
        >
          저장
        </Button>
      </Grid>
    </Grid>
  )
}

export default CounselTypeEditPage
