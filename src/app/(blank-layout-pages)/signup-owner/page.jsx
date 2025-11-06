// MUI Imports
import Box from '@mui/material/Box'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'
import SignupCard from './_components/SignupStep1Card'

export const metadata = {
  title: 'Login',
  description: 'Login to your account'
}

const SignupPage = async () => {
  const mode = await getServerMode()

  return (
    <Box className='content-center'>
      <SignupCard mode={mode} />
    </Box>
  )
}

export default SignupPage
