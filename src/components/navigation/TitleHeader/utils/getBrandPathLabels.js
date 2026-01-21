// Config Imports
import themeConfig from '@configs/themeConfig'

/**
 * 브랜드 경로에 대한 라벨을 가져오는 유틸리티 함수
 * @param {Array} segments - 경로 세그먼트 배열
 * @param {Object} params - URL 파라미터
 * @param {string} brandName - 브랜드 이름
 * @param {string} tabParam - 쿼리 파라미터의 tab 값
 * @param {Array} tabBoxData - 브랜드 탭 박스 데이터
 * @param {Object} additionalData - 추가 데이터 (예: assistantName 등)
 * @returns {Array} 경로 라벨 배열
 */
export const getBrandPathLabels = (segments, params, brandName, tabParam, tabBoxData, additionalData = {}) => {
  const labels = []

  // 브랜드 이름 사용
  if (brandName) {
    labels.push(brandName)
  } else {
    labels.push(themeConfig.brandLabel)
  }

  // 나머지 경로 매핑
  const routeSegment = segments[1] // /brand/[route]
  if (routeSegment && tabBoxData) {
    const tabItem = tabBoxData.find(tab => tab.route === routeSegment)
    if (tabItem) {
      labels.push(tabItem.label)

      // 뎁스 4 처리: [route]/edit?tab=ai%20faq&assistantId=n 패턴
      // segments[2]이 'edit'이고 tabParam이 있는 경우
      const hasEditSegment = segments[2] === 'edit'
      const hasRegisterSegment = segments[2] === 'register'

      if (hasEditSegment && tabParam && tabItem.children) {
        // tabParam으로 뎁스 3 children 찾기
        const childItem = tabItem.children.find(child => child.value === tabParam)

        if (childItem) {
          // 뎁스 3: children 라벨 추가
          labels.push(childItem.label)

          // 뎁스 4: action 라벨 추가
          if (childItem.children) {
            const actionItem = childItem.children.find(action => action.route === 'edit' || action.value === 'edit')
            if (actionItem) {
              labels.push(actionItem.label)
            }
          }
        }
      }
      // register 세그먼트 처리: /brand/counsel/register?tab=counsel+type 패턴
      else if (hasRegisterSegment && tabParam && tabItem.children) {
        // tabParam으로 뎁스 3 children 찾기
        const childItem = tabItem.children.find(child => child.value === tabParam)

        if (childItem) {
          // 뎁스 3: children 라벨 추가
          labels.push(childItem.label)
        }
        
        // 뎁스 4: '상담 유형 등록' 라벨 추가
        labels.push('상담 유형 등록')
      }
      // 쿼리 파라미터에서 children 탭 확인 (뎁스 3)
      else if (tabParam && tabItem.children) {
        const childItem = tabItem.children.find(child => child.value === tabParam)
        if (childItem) {
          labels.push(childItem.label)
        }
      }
      // 쿼리 파라미터가 없고 URL 세그먼트에 children 정보가 있는 경우
      else if (!tabParam && tabItem.children && segments[2]) {
        const childItem = tabItem.children.find(child => child.value === segments[2] || child.route === segments[2])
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
