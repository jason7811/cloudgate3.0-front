'use client'

/* Next.js Imports */
import { useSearchParams } from 'next/navigation'

/* MUI Imports */
import Grid from '@mui/material/Grid2'

/* Custom Components Imports */
import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'

/* PageContents Imports */
import AiFaq from '@app/(dashboard)/brand/[brandId]/ai-service/_components/AiFaq'
import AiChatbot from '@app/(dashboard)/brand/[brandId]/ai-service/_components/AiChatbot'

/* Constants Imports */
import { AI_SERVICE_TAB_TITLE } from '@features/brand/ai-service/lib/constants'

export default function AiServicePage() {
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab') || 'ai faq' // 기본값: AI FAQ 어시스턴트

  const currentConfig = AI_SERVICE_TAB_TITLE[tab] || AI_SERVICE_TAB_TITLE['ai faq']

  // 탭에 따른 컴포넌트 렌더링
  const renderTabContent = () => {
    switch (tab) {
      case 'ai faq':
        return <AiFaq />
      case 'ai chatbot':
        return <AiChatbot />
      default:
        return <AiFaq />
    }
  }

  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <TitleHeader
          title={currentConfig.title}
          subtitle={currentConfig.subtitle}
          tooltipContent={currentConfig.tooltipContent}
        />
      </Grid>
      <Grid size={12}>
        <Grid container rowSpacing={6}>
          {renderTabContent()}
        </Grid>
      </Grid>
    </Grid>
  )
}
