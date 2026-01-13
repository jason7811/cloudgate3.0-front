'use client'

/* Next.js Imports */
import { useSearchParams } from 'next/navigation'

/* MUI Imports */
import Grid from '@mui/material/Grid2'

/* Custom Components Imports */
import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'

/* Constants Imports */
import { CHAT_COUNSEL_TAB_TITLE } from './shared/const'

/* PageContents Imports */
import CounselCategory from '@app/(dashboard)/brand/[brandId]/chat-counsel/_components/counsel-category-tab/CounselCategory'
import CounselDistribution from '@app/(dashboard)/brand/[brandId]/chat-counsel/_components/counsel-distribution-tab/CounselDistribution'
import AutoMessage from '@app/(dashboard)/brand/[brandId]/chat-counsel/_components/auto-message-tab/AutoMessage'

export default function ChatCounselClient() {
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab') || 'counsel category' // 기본값: 상담 분류

  const currentConfig = CHAT_COUNSEL_TAB_TITLE[tab] || CHAT_COUNSEL_TAB_TITLE['counsel category']

  // 탭에 따른 컴포넌트 렌더링
  const renderTabContent = () => {
    switch (tab) {
      case 'counsel category':
        return <CounselCategory />
      case 'counsel distribution':
        return <CounselDistribution />
      case 'auto message':
        return <AutoMessage />
      default:
        return <CounselCategory />
    }
  }

  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <TitleHeader title={currentConfig.title} subtitle={currentConfig.subtitle} />
      </Grid>
      <Grid size={12}>{renderTabContent()}</Grid>
    </Grid>
  )
}
