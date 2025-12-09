'use client'

/* Next.js Imports */
import { useSearchParams } from 'next/navigation'

/* MUI Imports */
import Grid from '@mui/material/Grid2'

/* Custom Components Imports */
import TitleHeader from '@components/TitleHeader/TitleHeader'

/* PageContents Imports */
import SurveySetting from '@app/(dashboard)/brand/[brandId]/survey/_components/features/setting-tab/SurveySetting'
import SurveyRegister from '@app/(dashboard)/brand/[brandId]/survey/_components/features/register-tab/SurveyRegister'
import SurveyProgress from '@app/(dashboard)/brand/[brandId]/survey/_components/features/progress-tab/SurveyProgress'

/* Constants Imports */
import { SURVEY_TAB_TITLE } from '@features/brand/survey/lib'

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
