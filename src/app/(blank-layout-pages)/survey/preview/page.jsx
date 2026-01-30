import { Suspense } from 'react'
import Box from '@mui/material/Box'
import SurveyPreviewClient from './PreviewClient'

function PageWrapper() {
  return (
    <Suspense fallback={<Box className='content-center'>Loading...</Box>}>
      <SurveyPreviewClient />
    </Suspense>
  )
}

export default PageWrapper
