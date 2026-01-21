'use client'

import { useEffect } from 'react'

import Grid from '@mui/material/Grid2'

import Button from '@mui/material/Button'

import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'
import TitleHeader from '@/components/navigation/TitleHeader/TitleHeader'
import { mockCounselCategoryResponse } from '@/app/(dashboard)/brand/counsel/_components/shared/mockData'
import { useSearchParams } from 'next/navigation'
import CounselTreeTab from '../_components/tree-tab/CounselTreeTab'
import { useCategoryManagement } from '../_components/tree-tab/useCategoryManagement'

function CounselEditPage() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const counselId = searchParams.get('counselId')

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

  // counselId로 해당 경로의 카테고리 구조를 불러오기
  useEffect(() => {
    if (brandId && counselId) {
      const list = mockCounselCategoryResponse?.[brandId] ?? []

      // counselId를 키로 하는 맵 생성
      const counselMap = new Map()
      list.forEach(item => {
        counselMap.set(item.counselId, item)
      })

      // counselId에서 루트까지의 경로 찾기
      const findRootPath = id => {
        const item = counselMap.get(Number(id))
        if (!item) return []

        const path = [item]
        let current = item

        while (current.parentCounselId !== null) {
          const parent = counselMap.get(current.parentCounselId)
          if (!parent) break
          path.unshift(parent)
          current = parent
        }

        return path
      }

      // 경로 찾기
      const pathToEdit = findRootPath(counselId)

      if (pathToEdit.length > 0) {
        // 카테고리 구조를 트리 형태로 변환
        const buildTree = pathArray => {
          if (pathArray.length === 0) return []

          const [first, ...rest] = pathArray
          const item = counselMap.get(first.counselId)

          const node = {
            id: `category-${item.counselId}`,
            counselId: item.counselId,
            name: item.counselTitle,
            description: item.description || '',
            type: item.parentCounselId === null ? 'parent' : 'child',
            parent: item.parentCounselId ? `category-${item.parentCounselId}` : null,
            isActive: item.available,
            children: []
          }

          // 자식이 있으면 재귀적으로 추가
          if (item.childCounselIds && item.childCounselIds.length > 0) {
            item.childCounselIds.forEach(childId => {
              const childItem = counselMap.get(childId)
              if (childItem) {
                const childNode = {
                  id: `category-${childItem.counselId}`,
                  counselId: childItem.counselId,
                  name: childItem.counselTitle,
                  description: childItem.description || '',
                  type: 'child',
                  parent: node.id,
                  isActive: childItem.available,
                  children: []
                }

                // 3뎁스도 추가
                if (childItem.childCounselIds && childItem.childCounselIds.length > 0) {
                  childItem.childCounselIds.forEach(grandChildId => {
                    const grandChildItem = counselMap.get(grandChildId)
                    if (grandChildItem) {
                      childNode.children.push({
                        id: `category-${grandChildItem.counselId}`,
                        counselId: grandChildItem.counselId,
                        name: grandChildItem.counselTitle,
                        description: grandChildItem.description || '',
                        type: 'child',
                        parent: childNode.id,
                        isActive: grandChildItem.available,
                        children: []
                      })
                    }
                  })
                }

                node.children.push(childNode)
              }
            })
          }

          return [node]
        }

        const tree = buildTree(pathToEdit)
        setCategories(tree)

        // 클릭한 항목을 선택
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

        const targetNode = findNodeById(tree, counselId)
        if (targetNode) {
          handleCategorySelect(targetNode)
        }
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
        <Button variant='contained' color='primary' sx={{ width: 'fit-content', alignSelf: 'flex-end' }}>
          저장
        </Button>
      </Grid>
    </Grid>
  )
}

export default CounselEditPage
