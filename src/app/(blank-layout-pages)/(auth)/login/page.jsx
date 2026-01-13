// MUI Imports
import Box from '@mui/material/Box'

// Component Imports
import LoginCard from './_components/LoginCard'

export const metadata = {
  title: 'Login',
  description: 'Login to your account'
}

const LoginPage = () => {
  // Static export에서는 기본값 사용
  const mode = 'light'

  return (
    <Box className='content-center'>
      <LoginCard mode={mode} />
    </Box>
  )
}

export default LoginPage
