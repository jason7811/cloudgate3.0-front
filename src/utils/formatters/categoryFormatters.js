import {
  categoryOptions,
  subCategoryOptions,
  detailCategoryOptions
} from '@/app/(dashboard)/brand/ai-service/_components/lib/categoryMockData'

/**
 * 카테고리 ID로 이름 찾기
 */
export const getCategoryName = id => {
  const found = categoryOptions.find(opt => opt.id === id)
  return found?.name || id
}

export const getSubCategoryName = (categoryId, subCategoryId) => {
  const subOptions = subCategoryOptions[categoryId] || []
  const found = subOptions.find(opt => opt.id === subCategoryId)
  return found?.name || subCategoryId
}

export const getDetailCategoryName = (subCategoryId, detailCategoryId) => {
  const detailOptions = detailCategoryOptions[subCategoryId] || []
  const found = detailOptions.find(opt => opt.id === detailCategoryId)
  return found?.name || detailCategoryId
}

/**
 * 카테고리 이름들을 배열로 반환 [대분류, 중분류, 소분류]
 * @param {string} categoryId - 대분류 ID
 * @param {string} subCategoryId - 중분류 ID
 * @param {string} detailCategoryId - 소분류 ID
 * @returns {string[]} [대분류 이름, 중분류 이름, 소분류 이름]
 */
export const getCategoryNames = (categoryId, subCategoryId, detailCategoryId) => {
  const categoryName = categoryId ? getCategoryName(categoryId) : ''
  const subCategoryName = categoryId && subCategoryId ? getSubCategoryName(categoryId, subCategoryId) : ''
  const detailCategoryName =
    subCategoryId && detailCategoryId ? getDetailCategoryName(subCategoryId, detailCategoryId) : ''
  return [categoryName, subCategoryName, detailCategoryName]
}

/**
 * 카테고리 경로 생성 (대분류 > 중분류 > 소분류)
 */
export const getCategoryPath = (category, subCategory, detailCategory) => {
  const [categoryName, subCategoryName, detailCategoryName] = getCategoryNames(category, subCategory, detailCategory)
  return [categoryName, subCategoryName, detailCategoryName].filter(Boolean).join(' > ')
}

export const getMakeCategoryNames = (categoryParam, subCategoryParam, detailCategoryParam) => {
  const resolveName = (param, expectedDepth) => {
    if (!param) return ''
    // if it's an array, find the item with matching depth
    if (Array.isArray(param)) {
      const found = param.find(p => Number(p?.depth) === Number(expectedDepth))
      return found?.name || ''
    }
    // if it's an object, prefer matching depth, otherwise fallback to name if present
    if (typeof param === 'object') {
      if (Number(param?.depth) === Number(expectedDepth)) return param?.name || ''
      return param?.name || ''
    }
    // otherwise return empty
    return ''
  }

  const categoryName = resolveName(categoryParam, 1)
  const subCategoryName = resolveName(subCategoryParam, 2)
  const detailCategoryName = resolveName(detailCategoryParam, 3)

  return [categoryName, subCategoryName, detailCategoryName]
}

export const getMakeCategoryPath = (category, subCategory, detailCategory) => {
  const [categoryName, subCategoryName, detailCategoryName] = getMakeCategoryNames(
    category,
    subCategory,
    detailCategory
  )
  return [categoryName, subCategoryName, detailCategoryName].filter(Boolean).join(' > ')
}
