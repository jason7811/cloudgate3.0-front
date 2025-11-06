// MUI Imports
import Box from '@mui/material/Box'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'

export const metadata = {
  title: 'Login',
  description: 'Login to your account'
}

const LoginPage = async () => {
  const mode = await getServerMode()

  return (
    <Box className='content-center'>
      <>회원가입/초대 페이지</>
    </Box>
  )
}

export default LoginPage
