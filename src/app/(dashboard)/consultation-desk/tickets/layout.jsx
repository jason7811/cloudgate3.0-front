'use client'

import { Suspense } from 'react'

import { usePathname } from 'next/navigation'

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

export default function ConsultationDeskTicketsLayout({ children }) {
  const pathname = usePathname()

  // 경로에 따라 title과 subtitle 설정
  const getTitleConfig = () => {
    if (pathname?.includes('/my-tickets')) {
      return { title: '나에게 할당된 티켓', subtitle: '나에게 할당된 티켓 조회가 가능합니다.' }
    } else if (pathname?.includes('/all-tickets')) {
      return { title: '전체 티켓', subtitle: '내가 속한 지점의 모든 티켓을 보여줍니다.' }
    } else if (pathname?.includes('/register')) {
      return { title: '티켓 등록', subtitle: '신규로 티켓을 생성 할 수 있습니다.' }
    } else {
      return { title: '나에게 할당된 티켓', subtitle: '나에게 할당된 티켓 조회 및 상세 페이지입니다.' }
    }
  }

  const { title, subtitle } = getTitleConfig()

  return (
    <Suspense fallback={<div>로딩 중...</div>}>
      <Grid container spacing={6}>
        <Grid size={12}>
          <TabBoxWrapper tabData={tabBoxData} basePath='/consultation-desk/tickets' paramKey='tab' />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Grid container spacing={6}>
            <Grid size={12}>
              <TitleHeader title={title} subtitle={subtitle} />
            </Grid>
            <Grid size={12}>{children}</Grid>
          </Grid>
        </Grid>
      </Grid>
    </Suspense>
  )
}
