'use client'

import { Suspense } from 'react'

// MUI Imports
import { useSearchParams } from 'next/navigation'

import Box from '@mui/material/Box'

import EmailStep1 from './_components/EmailStep1'
import EmailStep2 from './_components/EmailStep2'
import EmailTimeOut from './_components/EmailTimeout'

function EmailCertificationContent() {
  const searchParams = useSearchParams()
  const step = searchParams.get('step')

  return (
    <Box className='content-center'>
      {step === '1' ? <EmailStep1 /> : step === '2' ? <EmailStep2 /> : <EmailTimeOut />}
    </Box>
  )
}

export default function EmailCertificationPage() {
  return (
    <Suspense fallback={<Box className='content-center'>Loading...</Box>}>
      <EmailCertificationContent />
    </Suspense>
  )
}
