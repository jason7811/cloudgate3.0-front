'use client'

import { Suspense } from 'react'

import { useSearchParams } from 'next/navigation'

import Grid from '@mui/material/Grid2'

import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import CounselCategory from './_components/counsel-category-tab/CounselCategory'
import CounselTemplate from './_components/counsel-template-tab/CounselTemplate'
import { COUNSEL_TAB_TITLE } from './_components/shared/const'

function CounselPageContent() {
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab') || 'counsel category' // 기본값: 설문조사 설정

  const currentConfig = COUNSEL_TAB_TITLE[tab] || COUNSEL_TAB_TITLE['counsel category']

  // 탭에 따른 컴포넌트 렌더링
  const renderTabContent = () => {
    switch (tab) {
      case 'counsel category':
        return <CounselCategory />
      case 'counsel template':
        return <CounselTemplate />
      default:
        return <CounselCategory />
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
      <Grid size={12}>{renderTabContent()}</Grid>
    </Grid>
  )
}

export default function CounselPage() {
  return (
    <Suspense fallback={<div>로딩 중...</div>}>
      <CounselPageContent />
    </Suspense>
  )
}
