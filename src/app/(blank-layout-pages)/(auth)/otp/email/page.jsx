'use client'

// MUI Imports
import Box from '@mui/material/Box'
import { useSearchParams } from 'next/navigation'
import EmailStep1 from './_components/EmailStep1'
import EmailStep2 from './_components/EmailStep2'
import EmailTimeOut from './_components/EmailTimeout'

export default function EmailCertificationPage() {
  const searchParams = useSearchParams()
  const step = searchParams.get('step')

  return (
    <Box className='content-center'>
      {step === '1' ? <EmailStep1 /> : step === '2' ? <EmailStep2 /> : <EmailTimeOut />}
    </Box>
  )
}
