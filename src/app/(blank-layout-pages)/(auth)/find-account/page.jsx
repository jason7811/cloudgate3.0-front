// MUI Imports
import Box from '@mui/material/Box'

// Component Imports
import FindAccountCard from './_components/FindAccountCard'

export const metadata = {
  title: 'Find Account',
  description: 'Find your account'
}

const FindAccountPage = () => {
  // Static export에서는 기본값 사용
  const mode = 'light'

  return (
    <Box className='content-center'>
      <FindAccountCard mode={mode} />
    </Box>
  )
}

export default FindAccountPage
