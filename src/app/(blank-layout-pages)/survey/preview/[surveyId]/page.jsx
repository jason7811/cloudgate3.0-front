'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import SurveyPreviewClient from './_components/SurveyPreviewClient'
import api from '@/api/brandApi'

function SurveyPreviewContent() {
  const searchParams = useSearchParams()
  const surveyId = searchParams.get('surveyId')

  // 설문조사 데이터 찾기
  const [survey, setSurvey] = useState(null)

  useEffect(() => {
    api.surveyManageApi().getFetchSurvey({
      sendData: {
        surveyId: surveyId
      }
    })
  }, [])

  if (!survey) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant='h6'>설문조사를 찾을 수 없습니다.</Typography>
      </Box>
    )
  }

  return <SurveyPreviewClient survey={survey} />
}

export default function SurveyPreviewPage() {
  return (
    <Suspense fallback={<Box className='content-center'>Loading...</Box>}>
      <SurveyPreviewContent />
    </Suspense>
  )
}
