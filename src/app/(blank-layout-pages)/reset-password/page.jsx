// MUI Imports
import Box from '@mui/material/Box'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'

export const metadata = {
  title: 'Login',
  description: 'Login to your account'
}

const ResetPasswordPage = async () => {
  const mode = await getServerMode()

  return <Box className='content-center'>비밀번호 초기화 페이지</Box>
}

export default ResetPasswordPage
