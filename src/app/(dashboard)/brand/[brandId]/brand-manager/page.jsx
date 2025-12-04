'use client'

import { useSearchParams } from 'next/navigation'
import Grid from '@mui/material/Grid2'
import TitleHeader from '@/components/TitleHeader/TitleHeader'
import BrandManager from './_components/BrandManager'
import { CounselNotice } from './_components/features/counsel-notice-tab'
import { BRAND_MANAGER_TAB_TITLE } from '@/features/brand/brand-manager/lib/constants'

export default function BrandManagerPage() {
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab') || 'default setting' // 기본값: 기본 설정

  const currentConfig = BRAND_MANAGER_TAB_TITLE[tab] || BRAND_MANAGER_TAB_TITLE['default setting']

  // 탭에 따른 컴포넌트 렌더링
  const renderTabContent = () => {
    switch (tab) {
      case 'default setting':
        return <BrandManager />
      case 'counsel notification':
        return <CounselNotice />
      default:
        return <BrandManager />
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
