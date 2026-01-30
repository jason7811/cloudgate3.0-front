'use client'

import { Suspense } from 'react'

import { useSearchParams } from 'next/navigation'

import Grid from '@mui/material/Grid2'

import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import SurveySetting from './_components/setting-tab/SurveySetting'
import SurveyRegister from './_components/register-tab/SurveyRegister'
import SurveyProgress from './_components/progress-tab/SurveyProgress'
import { SURVEY_TAB_TITLE } from './_components/shared'

function SurveyPageContent() {
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab') || 'survey setting' // 기본값: 설문조사 설정

  const currentConfig = SURVEY_TAB_TITLE[tab] || SURVEY_TAB_TITLE['survey setting']

  // 탭에 따른 컴포넌트 렌더링
  const renderTabContent = () => {
    switch (tab) {
      case 'survey setting':
        return <SurveySetting />
      case 'survey register':
        return <SurveyRegister />
      case 'survey progress':
        return <SurveyProgress />
      default:
        return <SurveySetting />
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

export default function SurveyPage() {
  return (
    <Suspense fallback={<div>로딩 중...</div>}>
      <SurveyPageContent />
    </Suspense>
  )
}
