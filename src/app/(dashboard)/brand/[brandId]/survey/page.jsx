'use client'

import { useSearchParams } from 'next/navigation'
import Grid from '@mui/material/Grid2'
import TitleHeader from '@/components/TitleHeader/TitleHeader'
import SurveySetting from './_components/view/SurveySetting'
import SurveyRegistration from './_components/view/SurveyRegistration'
import SurveyProgress from './_components/view/SurveyProgress'
import { SURVEY_TAB_TITLE } from './_components/lib/constants'

export default function SurveyPage() {
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab') || 'survey setting' // 기본값: 설문조사 설정

  const currentConfig = SURVEY_TAB_TITLE[tab] || SURVEY_TAB_TITLE['survey setting']

  // 탭에 따른 컴포넌트 렌더링
  const renderTabContent = () => {
    switch (tab) {
      case 'survey setting':
        return <SurveySetting />
      case 'create survey':
        return <SurveyRegistration />
      case 'survey progress':
        return <SurveyProgress />
      default:
        return <SurveySetting />
    }
  }

  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <TitleHeader
          title={currentConfig.title}
          subtitle={currentConfig.subtitle}
          tooltipTitle={currentConfig.tooltipTitle}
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
