'use client'

// MUI Imports
import Box from '@mui/material/Box'

// Component Imports
import SignupCard from './_components/SignupCard'

export default function SignupPage() {
  return (
    <Box className='content-center'>
      <SignupCard mode='owner' />
    </Box>
  )
}
