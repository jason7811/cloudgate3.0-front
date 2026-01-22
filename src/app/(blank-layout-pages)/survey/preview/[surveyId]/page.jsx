'use client'

import { Suspense } from 'react'

import Box from '@mui/material/Box'

function SurveyPreviewPage() {
  return <SurveyPreviewClient />
}

export default (
  <Suspense fallback={<Box className='content-center'>Loading...</Box>}>
    <SurveyPreviewPage />
  </Suspense>
)
