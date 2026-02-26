'use client'

import { Suspense, useCallback, useEffect } from 'react'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'

import Grid from '@mui/material/Grid2'

import TabBoxWrapper from '@/components/navigation/TabBox/TabBoxWrapper'
import TitleHeader from '@/components/navigation/TitleHeader/TitleHeader'

const tabBoxData = [
  {
    label: '나에게 할당된 티켓',
    value: 'my-tickets',
    route: 'my-tickets'
  },
  {
    label: '전체 티켓',
    value: 'all-tickets',
    route: 'all-tickets'
  }
]

const STORAGE_RETURNING_TO = 'ticketList_returningToList'

export default function ConsultationDeskTicketsLayout({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()

  // 경로에 따라 title과 subtitle 설정
  const getTitleConfig = () => {
    if (pathname?.includes('/my-tickets')) {
      return { title: '나에게 할당된 티켓', subtitle: '나에게 할당된 티켓 조회가 가능합니다.' }
    } else if (pathname?.includes('/all-tickets')) {
      return { title: '전체 티켓', subtitle: '내가 속한 지점의 모든 티켓을 보여줍니다.' }
    } else if (pathname?.includes('/register')) {
      return { title: '티켓 등록', subtitle: '신규로 티켓을 생성 할 수 있습니다.' }
    } else if (pathname?.includes('/detail')) {
      return { title: '티켓 상세', subtitle: '' }
    } else {
      return { title: '나에게 할당된 티켓', subtitle: '나에게 할당된 티켓 조회 및 상세 페이지입니다.' }
    }
  }

  const { title, subtitle } = getTitleConfig()

  // 상세에서 헤더 뒤로가기 클릭 시: 목록·페이지 복원용 sessionStorage 설정 후 router.back()
  const handleBackFromDetail = useCallback(() => {
    if (pathname?.includes('/detail')) {
      const fromList = searchParams?.get('fromList')
      if (fromList === 'all' || fromList === 'my') {
        try {
          sessionStorage.setItem(STORAGE_RETURNING_TO, fromList)
        } catch (_) {}
      }
    }
    router.back()
  }, [pathname, searchParams, router])

  const isDetailPage = pathname?.includes('/detail')

  // 상세 페이지일 때 fromList에 따라 탭 활성화 유지 (전체 티켓→상세 시 '전체 티켓' 탭 유지)
  const getActiveTabOverride = useCallback((path, params) => {
    if (!path?.includes('/detail')) return null
    const fromList = params?.get('fromList')
    if (fromList === 'all') return 'all-tickets'
    if (fromList === 'my') return 'my-tickets'
    return null
  }, [])

  // 상세가 아닌 다른 페이지(등록 등)로 왔을 때 복원 플래그 제거 → 메뉴로 목록 진입 시 1페이지
  useEffect(() => {
    if (typeof window === 'undefined') return
    const isListOrDetail =
      pathname?.includes('/all-tickets') || pathname?.includes('/my-tickets') || pathname?.includes('/detail')
    if (!isListOrDetail) {
      try {
        sessionStorage.removeItem(STORAGE_RETURNING_TO)
      } catch (_) {}
    }
  }, [pathname])

  return (
    <Suspense fallback={<div>로딩 중...</div>}>
      <Grid container spacing={6}>
        <Grid size={12}>
          <TabBoxWrapper
          tabData={tabBoxData}
          basePath='/consultation-desk/tickets'
          paramKey='tab'
          getActiveTabOverride={getActiveTabOverride}
        />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Grid container spacing={6}>
            <Grid size={12}>
              <TitleHeader
                title={title}
                subtitle={subtitle}
                onBackClick={isDetailPage ? handleBackFromDetail : undefined}
              />
            </Grid>
            <Grid size={12}>{children}</Grid>
          </Grid>
        </Grid>
      </Grid>
    </Suspense>
  )
}
