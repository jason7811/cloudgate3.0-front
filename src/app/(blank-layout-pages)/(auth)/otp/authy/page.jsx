'use client'

// MUI Imports
import Box from '@mui/material/Box'
import { useSearchParams } from 'next/navigation'
import AuthyStep2 from './_components/AuthyStep2'
import AuthyStep1 from './_components/AuthyStep1'

export default function OtpCertificationPage() {
  const searchParams = useSearchParams()
  const step = searchParams.get('step')

  return <Box className='content-center'>{step === '1' ? <AuthyStep1 /> : <AuthyStep2 />}</Box>
}
