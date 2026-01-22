'use client'

import { Suspense } from 'react'

import { useSearchParams } from 'next/navigation'

import Grid from '@mui/material/Grid2'

import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import BaseSetting from './_components/BaseSetting'
import CounselNotice from './_components/CounselNotice'
import { BRAND_MANAGER_TAB_TITLE } from './_components/shared'

function BrandManagerPageContent() {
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
        <TitleHeader title={currentConfig.title} subtitle={currentConfig.subtitle} />
      </Grid>
      <Grid size={12}>{renderTabContent()}</Grid>
    </Grid>
  )
}

export default function BrandManagerPage() {
  return (
    <Suspense fallback={<div>로딩 중...</div>}>
      <BrandManagerPageContent />
    </Suspense>
  )
}
