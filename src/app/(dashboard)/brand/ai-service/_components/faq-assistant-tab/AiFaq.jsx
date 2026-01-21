'use client'

import { useState } from 'react'

import { useSearchParams } from 'next/navigation'

/* Mui Imports */
import Grid from '@mui/material/Grid2'
import { Button } from '@mui/material'

/* Custom Components Imports */
import InfoBox from '@brand/components/InfoBox'
import { AssistantCard } from './AssistantCard'
import { AddBoxButton } from '@brand/components'
import { NoContentCard } from '@/components/cards/NoContentCard'
import AddAssistantDialog from './AddAssistantDialog'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'

/* Mock Data Imports */
import { getAiFaqAssistantData } from '@/app/(dashboard)/brand/ai-service/_components/lib/mockData'

/* Constants Imports */
import { AI_FAQ_INFO_BOX_CONTENT } from '@/app/(dashboard)/brand/ai-service/_components/faq-assistant-tab/shared/const'

const AiFaq = () => {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const aiFaqAssistantData = getAiFaqAssistantData(brandId)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [successDialogOpen, setSuccessDialogOpen] = useState(false)
  const [selectedAssistantId, setSelectedAssistantId] = useState(null)

  const handleAddBoxButtonClick = () => {
    setIsDialogOpen(true)
  }

  const handleDelete = assistantId => {
    setSelectedAssistantId(assistantId)
    setConfirmDialogOpen(true)
  }

  const handleConfirmDialogClose = buttonName => {
    setConfirmDialogOpen(false)

    if (buttonName === 'ok') {
      // 실제 삭제 로직 수행
      console.log('어시스턴트 삭제:', selectedAssistantId)
      setSuccessDialogOpen(true)
    }

    setSelectedAssistantId(null)
  }

  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false)
  }

  const hasData = aiFaqAssistantData && aiFaqAssistantData.length > 0

  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <InfoBox content={AI_FAQ_INFO_BOX_CONTENT} />
      </Grid>
      <Grid size={12}>
        {hasData ? (
          <Grid container direction='column' rowSpacing={4}>
            {aiFaqAssistantData.map(assistant => (
              <AssistantCard key={assistant.id} assistant={assistant} onDelete={() => handleDelete(assistant.id)} />
            ))}
            <AddBoxButton onClick={handleAddBoxButtonClick} children='어시스턴트 등록' />
          </Grid>
        ) : (
          <NoContentCard message='어시스턴트를 등록해주세요.'>
            <Button
              variant='outlined'
              color='primary'
              onClick={handleAddBoxButtonClick}
              children='어시스턴트 등록'
              sx={{ marginTop: '12px' }}
            />
          </NoContentCard>
        )}
      </Grid>
      <AddAssistantDialog isOpen={isDialogOpen} callbackClose={() => setIsDialogOpen(false)} />

      {/* 삭제 확인 다이얼로그 */}
      <AlertTwc
        title='등록된 어시스턴트를 삭제하시겠습니까?'
        message='삭제 시 어시스턴트에 등록된 FAQ는 초기화됩니다.'
        isOpen={confirmDialogOpen}
        useCancel={true}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleConfirmDialogClose}
      />

      {/* 삭제 완료 알림 */}
      <AlertTwc
        title=''
        message='삭제되었습니다.'
        isOpen={successDialogOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleSuccessDialogClose}
      />
    </Grid>
  )
}

export default AiFaq
