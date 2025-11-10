// MUI Imports
import Box from '@mui/material/Box'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'
import LoginCard from './_components/LoginCard'

export const metadata = {
  title: 'Login',
  description: 'Login to your account'
}

const LoginPage = async () => {
  const mode = await getServerMode()

  return (
    <Box className='content-center'>
      <LoginCard mode={mode} />
    </Box>
  )
}

export default LoginPage
