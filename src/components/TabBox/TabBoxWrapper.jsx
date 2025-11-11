'use client'

// React Imports
import { useState, useEffect } from 'react'
import { useParams, usePathname, useRouter } from 'next/navigation'

// Component Imports
import { TabBox } from '@/components/TabBox'

/**
 * TabBoxWrapper - 범용 TabBox 래퍼 컴포넌트
 *
 * @param {Object} props
 * @param {Array} props.tabData - 탭 데이터 배열 (value, label, route, children 포함)
 * @param {string} props.basePath - 기본 경로 (예: '/brand')
 * @param {string} props.paramKey - URL 파라미터 키 (예: 'brandId')
 * @param {Function} props.findParentTab - 부모 탭을 찾는 함수 (선택사항)
 */
const TabBoxWrapper = ({ tabData, basePath, paramKey, findParentTab }) => {
  const params = useParams()
  const pathname = usePathname()
  const router = useRouter()
  const paramValue = params?.[paramKey]

  // 현재 경로에서 활성 탭 추출
  const getActiveTabFromPath = () => {
    const segments = pathname.split('/')
    const lastSegment = segments[segments.length - 1]

    // route로 parent 탭 찾기
    const parentTab = tabData.find(tab => tab.route === lastSegment)
    if (parentTab) {
      return parentTab.value
    }

    // 기본값
    return tabData[0]?.value || ''
  }

  const [activeTab, setActiveTab] = useState(getActiveTabFromPath)

  // 경로 변경 시 activeTab 업데이트
  useEffect(() => {
    setActiveTab(getActiveTabFromPath())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const handleTabBoxCallback = event => {
    const { data } = event
    setActiveTab(data)

    // 탭 데이터 찾기
    const childTab = tabData.flatMap(tab => tab.children || []).find(child => child.value === data)

    // 부모 탭 찾기 (findParentTab 함수가 제공되면 사용, 아니면 직접 찾기)
    const parentTab = findParentTab ? findParentTab(data, tabData) : tabData.find(tab => tab.value === data)

    // 라우팅 처리
    if (childTab) {
      // children인 경우 부모 탭의 route로 라우팅
      const parentTabForChild = tabData.find(tab => tab.children?.some(child => child.value === data))
      if (parentTabForChild?.route) {
        router.push(`${basePath}/${paramValue}/${parentTabForChild.route}`)
      }
    } else if (parentTab?.route) {
      // parent인 경우 route로 라우팅
      router.push(`${basePath}/${paramValue}/${parentTab.route}`)
    }
  }

  return <TabBox tabList={tabData} callbackEvent={handleTabBoxCallback} activeTab={activeTab} />
}

export default TabBoxWrapper
