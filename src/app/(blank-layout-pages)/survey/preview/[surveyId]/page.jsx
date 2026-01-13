import React from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { SURVEY_MOCK_DATA } from '@/app/(dashboard)/brand/[brandId]/survey/_components/shared/mockData'
import SurveyPreviewClient from './_components/SurveyPreviewClient'

// Static export를 위한 generateStaticParams
export function generateStaticParams() {
  return SURVEY_MOCK_DATA.map(survey => ({
    surveyId: survey.id.toString()
  }))
}

async function SurveyPreviewPage({ params }) {
  const { surveyId } = await params
  const surveyIdNum = parseInt(surveyId)
  
  // 설문조사 데이터 찾기
  const survey = SURVEY_MOCK_DATA.find(s => s.id === surveyIdNum)

  if (!survey) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant='h6'>설문조사를 찾을 수 없습니다.</Typography>
      </Box>
    )
  }

  return <SurveyPreviewClient survey={survey} />
}

export default SurveyPreviewPage
