'use client'

import { Suspense } from 'react'

import { useSearchParams } from 'next/navigation'

// MUI Imports
import Box from '@mui/material/Box'

// Component Imports
import SignupCard from '../_components/SignupCard'

function SignupInviteContent() {
  const searchParams = useSearchParams()

  // 초대 링크에서 받은 정보 (쿼리 파라미터)
  // TODO: 실제로는 서버에서 토큰 검증 후 워크플레이스명, 이메일 가져오기
  const workspaceName = searchParams.get('workspaceName') || '하이마트'
  const email = searchParams.get('email') || 'abcd@himart.co.kr'

  return (
    <Box className='content-center'>
      <SignupCard mode='invite' workspaceName={workspaceName} email={email} />
    </Box>
  )
}

export default function SignupInvitePage() {
  return (
    <Suspense fallback={<Box className='content-center'>Loading...</Box>}>
      <SignupInviteContent />
    </Suspense>
  )
}
