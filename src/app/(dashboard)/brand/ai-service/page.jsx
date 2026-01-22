'use client'

import { Suspense } from 'react'

import { useSearchParams } from 'next/navigation'

import Grid from '@mui/material/Grid2'

import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import { AiFaq, AiChatbot } from './_components'
import { AI_SERVICE_TAB_TITLE } from './_components/lib/const'

function AiServicePageContent() {
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab') || 'ai faq' // 기본값: AI FAQ 어시스턴트

  const currentConfig = AI_SERVICE_TAB_TITLE[tab] || AI_SERVICE_TAB_TITLE['ai faq']

  // 탭에 따른 컴포넌트 렌더링
  const renderTabContent = () => {
    switch (tab) {
      case 'ai faq':
        return <AiFaq />
      case 'ai chatbot':
        return <AiChatbot />
      default:
        return <AiFaq />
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

export default function AiServicePage() {
  return (
    <Suspense fallback={<div>로딩 중...</div>}>
      <AiServicePageContent />
    </Suspense>
  )
}
