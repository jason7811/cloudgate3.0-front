// MUI Imports
import Box from '@mui/material/Box'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'
import FindAccountCard from './_components/FindAccountCard'

export const metadata = {
  title: 'Find Account',
  description: 'Find to your account'
}

const LoginPage = async () => {
  const mode = await getServerMode()

  return (
    <Box className='content-center'>
      <FindAccountCard mode={mode} />
    </Box>
  )
}

export default LoginPage
