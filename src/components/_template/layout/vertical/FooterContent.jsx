'use client'

// Next Imports
import Link from 'next/link'

// Third-party Imports
import classnames from 'classnames'

// Hook Imports
import { Typography } from '@mui/material'

import useVerticalNav from '@menu/hooks/useVerticalNav'

// Util Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'

const FooterContent = () => {
  // Hooks
  const { isBreakpointReached } = useVerticalNav()

  return (
    <div
      className={classnames(verticalLayoutClasses.footerContent, 'flex items-center justify-between flex-wrap gap-4')}
    >
      <Typography variant='body1' color='text.secondary'>
        The White Communication
      </Typography>
      {!isBreakpointReached && (
        <div className='flex items-center gap-4'>
          <Link
            href='https://thewhitecommunication.notion.site'
            target='_blank'
            rel='noopener noreferrer'
            className='text-secondary text-[13px]'
          >
            이용가이드
          </Link>
          <Link
            href='https://thewc.co.kr/termsofservice/'
            target='_blank'
            rel='noopener noreferrer'
            className='text-secondary text-[13px]'
          >
            서비스 이용약관
          </Link>
          <Link
            href='https://thewc.co.kr/privacypolicy/'
            target='_blank'
            rel='noopener noreferrer'
            className='text-secondary text-[13px]'
          >
            개인정보 처리방침
          </Link>
          <Link
            href='https://thewc.co.kr/privacypolicy-cgterms/'
            target='_blank'
            rel='noopener noreferrer'
            className='text-secondary text-[13px]'
          >
            개인정보 수집 및 이용
          </Link>
        </div>
      )}
    </div>
  )
}

export default FooterContent
