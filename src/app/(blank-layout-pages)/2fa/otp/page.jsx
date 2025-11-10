// MUI Imports
import Box from '@mui/material/Box'
import OtpStep2 from './_components/OtpStep2'
import OtpStep1 from './_components/OtpStep1'

export const metadata = {
  title: 'Check User OTP',
  description: 'Login to your account'
}

const OtpCertificationPagePage = async () => {
  return (
    <Box className='content-center'>
      <OtpStep2 />
    </Box>
  )
}

export default OtpCertificationPagePage
