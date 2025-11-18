import tabBoxData from '../config/tabBoxData'

/**
 * 부모 탭 value를 URL slug로 변환
 * ex) 'brand manage' → 'brand-manage'
 */
export const brandValueToSlug = value => {
  return value.toLowerCase().replace(/\s+/g, '-')
}

/**
 * URL slug를 부모 탭 value로 변환
 * ex) 'brand-manage' → 'brand manage'
 */
export const brandSlugToValue = slug => {
  return slug.replace(/-/g, ' ')
}

/**
 * 부모 탭 value로 부모 탭 데이터 찾기
 */
export const brandFindParentTab = (value, tabData = tabBoxData) => {
  return tabData.find(tab => tab.value === value)
}

/**
 * 첫 번째 부모 탭의 route 반환
 */
export const brandGetFirstParentTabSlug = () => {
  return tabBoxData[0]?.route || brandValueToSlug(tabBoxData[0]?.value || '')
}
