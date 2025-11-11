'use client'

import { useSearchParams } from 'next/navigation'
import TitleHeader from '@/components/TitleHeader/TitleHeader'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

// 각 탭에 해당하는 컴포넌트 (임시 - 실제 컴포넌트로 교체 필요)
const SurveySetting = () => {
  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant='h6'>설문조사 설정</Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 2 }}>
        설문조사 설정 컴포넌트 내용
      </Typography>
    </Box>
  )
}

const SurveyRegistration = () => {
  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant='h6'>설문조사 등록</Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 2 }}>
        설문조사 등록 컴포넌트 내용
      </Typography>
    </Box>
  )
}

const SurveyProgress = () => {
  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant='h6'>설문조사 진행 상태</Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 2 }}>
        설문조사 진행 상태 컴포넌트 내용
      </Typography>
    </Box>
  )
}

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
    <>
      <TitleHeader title={currentConfig.title} subtitle={currentConfig.subtitle} />
      {renderTabContent()}
    </>
  )
}
