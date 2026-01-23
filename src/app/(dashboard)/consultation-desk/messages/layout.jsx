'use client'

import { Suspense } from 'react'

import { usePathname } from 'next/navigation'

import Grid from '@mui/material/Grid2'

import TabBoxWrapper from '@/components/navigation/TabBox/TabBoxWrapper'
import TitleHeader from '@/components/navigation/TitleHeader/TitleHeader'

const tabBoxData = [
  {
    label: '메시지 발송',
    value: 'send',
    route: 'send'
  },
  {
    label: '메시지 템플릿',
    value: 'templates',
    route: 'templates'
  },
  {
    label: '메시지 발송 내역',
    value: 'history',
    route: 'history'
  }
]

export default function ConsultationDeskMessagesLayout({ children }) {
  const pathname = usePathname()

  // 경로에 따라 title과 subtitle 설정
  const getTitleConfig = () => {
    if (pathname?.includes('/send')) {
      return { title: '메시지 발송', subtitle: '문자, 카카오톡 알림톡 서비스에 대한 메시지 발송 관리가 가능합니다.' }
    } else if (pathname?.includes('/templates')) {
      return { title: '메시지 템플릿', subtitle: '문자, 카카오톡 알림톡 서비스 관리가 가능합니다.' }
    } else if (pathname?.includes('/history')) {
      return {
        title: '메시지 발송 내역',
        subtitle: 'SMS, 카카오톡 알림톡 서비스에 대한 메시지 발송 내역 조회가 가능합니다.'
      }
    } else {
      return { title: '메시지 발송', subtitle: '문자, 카카오톡 알림톡 서비스에 대한 메시지 발송 관리가 가능합니다.' }
    }
  }

  const { title, subtitle } = getTitleConfig()

  return (
    <Suspense fallback={<div>로딩 중...</div>}>
      <Grid container spacing={6}>
        <Grid size={12}>
          <TabBoxWrapper tabData={tabBoxData} basePath='/consultation-desk/messages' paramKey='tab' />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Grid container spacing={6}>
            <Grid size={12}>
              <TitleHeader title={title} subtitle={subtitle} />
            </Grid>
            <Grid size={12}>{children}</Grid>
          </Grid>
        </Grid>
      </Grid>
    </Suspense>
  )
}
