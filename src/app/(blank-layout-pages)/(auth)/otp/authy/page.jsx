'use client'
import { Suspense } from 'react'

// MUI Imports
import { useSearchParams } from 'next/navigation'

import Box from '@mui/material/Box'

import AuthyStep2 from './_components/AuthyStep2'
import AuthyStep1 from './_components/AuthyStep1'

function OtpCertificationContent() {
  const searchParams = useSearchParams()
  const step = searchParams.get('step')

  return <Box className='content-center'>{step === '1' ? <AuthyStep1 /> : <AuthyStep2 />}</Box>
}

export default function OtpCertificationPage() {
  return (
    <Suspense fallback={<Box className='content-center'>Loading...</Box>}>
      <OtpCertificationContent />
    </Suspense>
  )
}
