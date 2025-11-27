// Config Imports
import themeConfig from '@configs/themeConfig'

/**
 * 브랜드 경로에 대한 라벨을 가져오는 유틸리티 함수
 * @param {Array} segments - 경로 세그먼트 배열
 * @param {Object} params - URL 파라미터
 * @param {string} brandName - 브랜드 이름
 * @param {string} tabParam - 쿼리 파라미터의 tab 값
 * @param {Array} tabBoxData - 브랜드 탭 박스 데이터
 * @returns {Array} 경로 라벨 배열
 */
export const getBrandPathLabels = (segments, params, brandName, tabParam, tabBoxData) => {
  const labels = []

  // 브랜드 이름 사용
  if (brandName) {
    labels.push(brandName)
  } else {
    labels.push(themeConfig.brandLabel)
  }

  // 나머지 경로 매핑
  const routeSegment = segments[2] // /brand/[brandId]/[route]
  if (routeSegment && tabBoxData) {
    const tabItem = tabBoxData.find(tab => tab.route === routeSegment)
    if (tabItem) {
      labels.push(tabItem.label)

      // 쿼리 파라미터에서 children 탭 확인
      if (tabParam && tabItem.children) {
        const childItem = tabItem.children.find(child => child.value === tabParam)
        if (childItem) {
          labels.push(childItem.label)
        }
      }
      // 쿼리 파라미터가 없고 URL 세그먼트에 children 정보가 있는 경우
      else if (!tabParam && tabItem.children && segments[3]) {
        const childItem = tabItem.children.find(child => child.value === segments[3] || child.route === segments[3])
        if (childItem) {
          labels.push(childItem.label)
        }
      }
    } else {
      // 매핑되지 않은 경로는 그대로 표시
      labels.push(routeSegment)
    }
  }

  return labels
}
