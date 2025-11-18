// MUI Imports
import Box from '@mui/material/Box'
import EmailStep1 from './_components/EmailStep1'
import EmailStep2 from './_components/EmailStep2'
import EmailTimeOut from './_components/EmailTimeout'

export const metadata = {
  title: 'Check User Email',
  description: 'Login to your account'
}

const EmailCertificationPage = async () => {
  return (
    <Box className='content-center'>
      <EmailTimeOut />
    </Box>
  )
}

export default EmailCertificationPage
