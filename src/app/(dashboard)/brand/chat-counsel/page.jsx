'use client'

import { Suspense } from 'react'

import { useSearchParams } from 'next/navigation'

import Grid from '@mui/material/Grid2'

import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import CounselCategory from './_components/counsel-category-tab/CounselCategory'
import CounselDistribution from './_components/counsel-distribution-tab/CounselDistribution'
import AutoMessage from './_components/auto-message-tab/AutoMessage'
import { CHAT_COUNSEL_TAB_TITLE } from './_components/shared/const'

function ChatCounselPageContent() {
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab') || 'counsel category' // 기본값: 상담 분류

  const currentConfig = CHAT_COUNSEL_TAB_TITLE[tab] || CHAT_COUNSEL_TAB_TITLE['counsel category']

  // 탭에 따른 컴포넌트 렌더링
  const renderTabContent = () => {
    switch (tab) {
      case 'counsel category':
        return <CounselCategory />
      case 'counsel distribution':
        return <CounselDistribution />
      case 'auto message':
        return <AutoMessage />
      default:
        return <CounselCategory />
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

export default function ChatCounselPage() {
  return (
    <Suspense fallback={<div>로딩 중...</div>}>
      <ChatCounselPageContent />
    </Suspense>
  )
}
