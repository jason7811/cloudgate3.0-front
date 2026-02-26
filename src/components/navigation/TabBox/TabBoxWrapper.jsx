'use client'

// React Imports
import { useState, useEffect } from 'react'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'

// Component Imports
import { TabBox } from '@/components/navigation/TabBox'

/**
 * TabBoxWrapper - 범용 TabBox 래퍼 컴포넌트
 *
 ** TabBox로 라우팅을 관리해야 하는 경우 레이아웃 컴포넌트에서 사용
 *
 * @param {Object} props
 * @param {Array} props.tabData - 탭 데이터 배열 (value, label, route, children 포함)
 * @param {string} props.basePath - 기본 경로 (예: '/brand')
 * @param {string} props.paramKey - URL 파라미터 키 (예: 'brandId')
 * @param {Function} props.findParentTab - 부모 탭을 찾는 함수 (선택사항)
 * @param {Function} props.getActiveTabOverride - (pathname, searchParams) => tabValue | null. 상세 등 pathname에 탭이 없을 때 활성 탭 지정 (선택사항)
 */
const TabBoxWrapper = ({ tabData, basePath, paramKey, findParentTab, getActiveTabOverride }) => {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const paramValue = searchParams.get(paramKey)

  // 쿼리 파라미터에서 탭 값 추출 (문자열로 변환하여 dependency array에 사용)
  const tabParam = searchParams.get('tab')

  // 현재 경로에서 활성 탭 추출
  const getActiveTabFromPath = () => {
    if (typeof getActiveTabOverride === 'function') {
      const override = getActiveTabOverride(pathname, searchParams)
      if (override != null && override !== '') return override
    }

    // 쿼리 파라미터에서 탭 확인
    if (tabParam) {
      // 쿼리 파라미터로 전달된 탭이 children에 있는지 확인
      const foundChildTab = tabData.flatMap(tab => tab.children || []).find(child => child.value === tabParam)

      if (foundChildTab) {
        return tabParam
      }

      // 쿼리 파라미터로 전달된 탭이 parent에 있는지 확인
      const foundParentTab = tabData.find(tab => tab.value === tabParam)

      if (foundParentTab) {
        return tabParam
      }
    }

    // pathname에서 세그먼트 추출
    const segments = pathname.split('/').filter(segment => segment !== '')

    // 마지막 세그먼트를 route로 확인
    if (segments.length > 0) {
      const lastSegment = segments[segments.length - 1]
      const parentTab = tabData.find(tab => tab.route === lastSegment)

      if (parentTab) {
        // children이 있으면 첫 번째 자식 value 반환 → 기본 페이지에서도 드롭다운에 "기본 설정" 선택 UI 표시
        if (parentTab.children?.length > 0) {
          return parentTab.children[0].value
        }
        return parentTab.value
      }
    }

    // 기본값
    return tabData[0]?.value || ''
  }

  const [activeTab, setActiveTab] = useState(() => getActiveTabFromPath())

  // 경로 변경 시 activeTab 업데이트
  useEffect(() => {
    setActiveTab(getActiveTabFromPath())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, tabParam, tabData, getActiveTabOverride])

  const handleTabBoxCallback = event => {
    const { data } = event

    setActiveTab(data)

    // 탭 데이터 찾기
    const childTab = tabData.flatMap(tab => tab.children || []).find(child => child.value === data)

    // 부모 탭 찾기 (findParentTab 함수가 제공되면 사용, 아니면 직접 찾기)
    const parentTab = findParentTab ? findParentTab(data, tabData) : tabData.find(tab => tab.value === data)

    // 라우팅 처리
    if (childTab) {
      // children인 경우 부모 탭의 route로 라우팅하고 쿼리 파라미터 추가
      const parentTabForChild = tabData.find(tab => tab.children?.some(child => child.value === data))

      if (parentTabForChild?.route) {
        // 쿼리 파라미터로 children의 value 전달
        const queryParams = new URLSearchParams()

        if (paramValue) queryParams.set(paramKey, paramValue)
        queryParams.set('tab', data)
        router.push(`${basePath}/${parentTabForChild.route}?${queryParams.toString()}`)
      }
    } else if (parentTab?.route) {
      // parent인 경우 route로 라우팅
      const queryParams = new URLSearchParams()

      if (paramValue) queryParams.set(paramKey, paramValue)
      router.push(`${basePath}/${parentTab.route}?${queryParams.toString()}`)
    }
  }

  return <TabBox tabList={tabData} callbackEvent={handleTabBoxCallback} activeTab={activeTab} />
}

export default TabBoxWrapper
