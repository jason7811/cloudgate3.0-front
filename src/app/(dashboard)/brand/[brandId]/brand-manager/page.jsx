'use client'

import { useSearchParams } from 'next/navigation'
import Grid from '@mui/material/Grid2'
import TitleHeader from '@/components/TitleHeader/TitleHeader'
import BaseSetting from './_components/view/BaseSetting'
import CounselNotice from './_components/view/CounselNotice'
import { BRAND_MANAGER_TAB_TITLE } from './_components/lib/constants'

export default function BrandManagerPage() {
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab') || 'default setting' // 기본값: 기본 설정

  const currentConfig = BRAND_MANAGER_TAB_TITLE[tab] || BRAND_MANAGER_TAB_TITLE['default setting']

  // 탭에 따른 컴포넌트 렌더링
  const renderTabContent = () => {
    switch (tab) {
      case 'default setting':
        return <BaseSetting />
      case 'counsel notification':
        return <CounselNotice />
      default:
        return <BaseSetting />
    }
  }

  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <TitleHeader
          title={currentConfig.title}
          subtitle={currentConfig.subtitle}
          tooltipContent={currentConfig.tooltipContent}
        />
      </Grid>
      <Grid size={12}>
        <Grid container rowSpacing={6}>
          {renderTabContent()}
        </Grid>
      </Grid>
    </Grid>
  )
}
