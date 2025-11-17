// MUI Imports
import Box from '@mui/material/Box'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'
import ChangePasswordCard from './_components/ChangePasswordCard'

export const metadata = {
  title: 'Change Password',
  description: 'Change your password'
}

const ChangePasswordPage = async () => {
  const mode = await getServerMode()

  return (
    <Box className='content-center'>
      <ChangePasswordCard mode={mode} />
    </Box>
  )
}

export default ChangePasswordPage
