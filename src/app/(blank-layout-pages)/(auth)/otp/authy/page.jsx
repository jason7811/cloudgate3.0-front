// MUI Imports
import Box from '@mui/material/Box'
import AuthyStep2 from './_components/AuthyStep2'
import AuthyStep1 from './_components/AuthyStep1'

export const metadata = {
  title: 'Check User OTP',
  description: 'Check to your account'
}

const OtpCertificationPagePage = async () => {
  return (
    <Box className='content-center'>
      <AuthyStep2 />
    </Box>
  )
}

export default OtpCertificationPagePage
