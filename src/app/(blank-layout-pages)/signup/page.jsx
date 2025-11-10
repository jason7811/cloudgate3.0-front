// MUI Imports
import Box from '@mui/material/Box'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'
import SignupCard from './_components/SignupCard'

export const metadata = {
  title: 'Signup',
  description: 'Sign up to your account'
}

const SignupPage = async () => {
  return (
    <Box className='content-center'>
      <SignupCard mode='owner' />
    </Box>
  )
}

export default SignupPage
