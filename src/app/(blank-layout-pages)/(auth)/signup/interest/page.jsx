// MUI Imports
import Box from '@mui/material/Box'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'
import SignupInterestCard from './_components/SignupInterestCard'

export const metadata = {
  title: 'Pick Interest',
  description: 'Pick your interest'
}

const SignupInterestPage = async () => {
  const mode = await getServerMode()

  return (
    <Box className='content-center'>
      <SignupInterestCard mode={mode} />
    </Box>
  )
}

export default SignupInterestPage
