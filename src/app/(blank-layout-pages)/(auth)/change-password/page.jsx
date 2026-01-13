// MUI Imports
import Box from '@mui/material/Box'

// Component Imports
import ChangePasswordCard from './_components/ChangePasswordCard'

export const metadata = {
  title: 'Change Password',
  description: 'Change your password'
}

const ChangePasswordPage = () => {
  // Static export에서는 기본값 사용
  const mode = 'light'

  return (
    <Box className='content-center'>
      <ChangePasswordCard mode={mode} />
    </Box>
  )
}

export default ChangePasswordPage
