import { categoryOptions, subCategoryOptions, detailCategoryOptions } from './categoryData'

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
 * 카테고리 경로 생성 (대분류 > 중분류 > 소분류)
 */
export const getCategoryPath = (category, subCategory, detailCategory) => {
  const categoryName = getCategoryName(category)
  const subCategoryName = getSubCategoryName(category, subCategory)
  const detailCategoryName = getDetailCategoryName(subCategory, detailCategory)
  return [categoryName, subCategoryName, detailCategoryName].filter(Boolean).join(' > ')
}
