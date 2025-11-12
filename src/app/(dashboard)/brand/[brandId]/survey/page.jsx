'use client'

import { useSearchParams } from 'next/navigation'
import Grid from '@mui/material/Grid2'
import TitleHeader from '@/components/TitleHeader/TitleHeader'
import SurveySetting from './_components/view/SurveySetting'
import SurveyRegistration from './_components/view/SurveyRegistration'
import SurveyProgress from './_components/view/SurveyProgress'

export default function SurveyPage() {
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab') || 'survey setting' // 기본값: 설문조사 설정

  // 탭에 따른 제목과 부제목 매핑
  const tabConfig = {
    'survey setting': {
      title: '설문조사 설정',
      subtitle: '상담한 고객님을 대상으로 설문조사 진행을 설정할 수 있습니다.'
    },
    'create survey': {
      title: '설문조사 등록',
      subtitle: '브랜드별로 설문조사 등록을 할 수 있습니다.'
    },
    'survey progress': {
      title: '설문조사 진행 상태',
      subtitle: '브랜드별로 설문조사 진행 상태를 관리할 수 있습니다.'
    }
  }

  const tooltipTitle = `∙ 설문조사 알림 톡 템플릿 수정은 기존 알림톡 템플릿 삭제 후, 새로운 템플릿 등록이 가능합니다.
    ∙ 알림톡 템플릿을 삭제한 경우 설문조사 사용 설정이 ‘사용 안 함’ 상태로 변경됩니다.`

  const currentConfig = tabConfig[tab] || tabConfig['survey setting']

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
        <TitleHeader title={currentConfig.title} subtitle={currentConfig.subtitle} tooltipTitle={tooltipTitle} />
      </Grid>
      <Grid size={12}>
        <Grid container rowSpacing={6}>
          {renderTabContent()}
        </Grid>
      </Grid>
    </Grid>
  )
}
