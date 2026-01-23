import { useState, useEffect } from 'react'

/**
 * 카테고리 관리 로직을 담당하는 커스텀 훅
 * 카테고리 CRUD 및 상태 관리
 * @param {Array} initialCategories - 초기 카테고리 배열
 * @param {Object} options - 옵션 객체
 * @param {boolean} options.autoSelectFirst - 카테고리 로드 시 자동으로 첫 번째 항목 선택 여부 (기본값: true)
 */
export function useCategoryManagement(initialCategories = [], options = {}) {
  const { autoSelectFirst = true } = options
  const [categories, setCategories] = useState(initialCategories)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [categoryName, setCategoryName] = useState('')
  const [categoryDescription, setCategoryDescription] = useState('')
  const [isActive, setIsActive] = useState(true)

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
      isActive: true,
      isUsed: false,
      hasCounselor: false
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

  // 카테고리가 추가되고 선택된 카테고리가 없으면 첫 번째 분류 선택 (옵션에 따라)
  useEffect(() => {
    if (autoSelectFirst && categories && categories.length > 0 && !selectedCategory) {
      handleCategorySelect(categories[0])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, autoSelectFirst])

  // isActive 변경 시 categories 배열 업데이트
  useEffect(() => {
    if (selectedCategory && isActive !== undefined && selectedCategory.isActive !== isActive) {
      handleCategoryUpdate(selectedCategory.id, { isActive })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, selectedCategory?.id])

  return {
    // 상태
    categories,
    selectedCategory,
    categoryName,
    categoryDescription,
    isActive,
    // 상태 변경 함수
    setCategories,
    setCategoryName,
    setCategoryDescription,
    setIsActive,
    // 핸들러 함수
    handleCategorySelect,
    handleAddCategory,
    handleDeleteCategory,
    handleCategoryUpdate,
    // 유틸 함수
    getCategoryDepth,
    getCategoryNameByDepth
  }
}
