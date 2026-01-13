// MUI Imports
import Box from '@mui/material/Box'

// Component Imports
import SignupInterestCard from './_components/SignupInterestCard'

export const metadata = {
  title: 'Pick Interest',
  description: 'Pick your interest'
}

const SignupInterestPage = () => {
  // Static export에서는 기본값 사용
  const mode = 'light'

  return (
    <Box className='content-center'>
      <SignupInterestCard mode={mode} />
    </Box>
  )
}

export default SignupInterestPage
