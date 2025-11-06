// MUI Imports
import Box from '@mui/material/Box'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'
import SignupCard from '../_components/SignupCard'

export const metadata = {
  title: 'Signup - Invite',
  description: 'Sign up with invitation'
}

const SignupInvitePage = async ({ searchParams }) => {
  const mode = await getServerMode()

  // 초대 링크에서 받은 정보 (쿼리 파라미터 또는 서버에서 가져온 정보)
  // TODO: 실제로는 서버에서 토큰 검증 후 워크플레이스명, 이메일 가져오기
  const workspaceName = searchParams?.workspaceName || '하이마트'
  const email = searchParams?.email || 'abcd@himart.co.kr'

  return (
    <Box className='content-center'>
      <SignupCard mode='invite' workspaceName={workspaceName} email={email} />
    </Box>
  )
}

export default SignupInvitePage
