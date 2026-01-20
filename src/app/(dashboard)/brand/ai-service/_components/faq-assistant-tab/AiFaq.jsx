'use client'

import { useEffect, useState } from 'react'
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

/* brand API Imports */
import api from '@/api/brandApi'

/* Constants Imports */
import { AI_FAQ_INFO_BOX_CONTENT } from '@/app/(dashboard)/brand/ai-service/_components/faq-assistant-tab/shared/const'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

const AiFaq = () => {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  console.log('AiFaq brandId : ', brandId)

  const [aiFaqAssistantData, setAiFaqAssistantData] = useState([])
  const [brandCustomOptionMap, setBrandCustomOptionMap] = useState({})

  useEffect(() => {
    let mounted = true

    const Data = {
      brandId: brandId
    }

    api
      .faqAssistantApi()
      .getAIFaqSettings(Data)
      .then(res => {
        if (!mounted) return
        const maybeBody = res?.data ?? res
        const payload = maybeBody?.data ?? maybeBody
        console.log('faqAssistantApi: getAIFaqSettings payload ->', payload)

        if (payload) {
          try {
            setAiFaqAssistantData(payload.assistances || [])
            setBrandCustomOptionMap(payload.brandCustomOptionMap || {})
          } catch (e) {
            console.error('faqAssistantApi: getAIFaqSettings failed ->', e)
          }
        }
      })
      .catch(err => console.error('faqAssistantApi: getAIFaqSettings error ->', err))

    return () => {
      mounted = false
    }
  }, [brandId])

  // TODO: case 'ASSISTANCE_FAQ_BULK_COMPLETE': 소켓으로 이벤트를 받는경우 getAIFaqSettings(Data) 다시 호출해서 데이터 갱신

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

    if (buttonName !== 'ok') {
      setSelectedAssistantId(null)
      return
    }

    try {
      // 1. 실제 삭제 API 호출
      const Data = {
        assistantId: selectedAssistantId
      }

      api
        .faqAssistantApi()
        .deleteAIFaqAssistants(Data)
        .then(res => {
          // 2. 성공 시에만 성공 다이얼로그
          setSuccessDialogOpen(true)
        })
        .catch(err => console.error('어시스턴트 삭제 실패:', err))
    } catch (error) {
      console.error('어시스턴트 삭제 실패:', error)
      // 실패 안내 UI (toast, alert 등)
      // setErrorDialogOpen(true)
    } finally {
      // 3. 모든 처리 이후 상태 정리
      setSelectedAssistantId(null)
    }
  }

  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false)
  }

  const hasData = aiFaqAssistantData && aiFaqAssistantData.length > 0

  return (
    <Grid container rowSpacing={6} width={CONTENT_WIDTH}>
      <Grid size={12}>
        <InfoBox content={AI_FAQ_INFO_BOX_CONTENT} />
      </Grid>
      <Grid size={12}>
        {hasData ? (
          <Grid container direction='column' rowSpacing={4}>
            <Button variant='outlined' color='primary' size='small' sx={{ alignSelf: 'flex-end', mb: 2 }}>
              <i className='tabler-settings' style={{ marginRight: '4px', fontSize: '14px' }} />
              어시스턴트 설정
            </Button>
            {aiFaqAssistantData.map(assistant => (
              <AssistantCard
                key={assistant.id}
                assistant={assistant}
                brandCustomOptionMap={brandCustomOptionMap}
                onDelete={() => handleDelete(assistant.id)}
              />
            ))}
            {aiFaqAssistantData.length < 2 && (
              <Grid>
                <AddBoxButton onClick={handleAddBoxButtonClick} children='어시스턴트 등록' />
              </Grid>
            )}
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
      <AddAssistantDialog
        isOpen={isDialogOpen}
        callbackClose={() => setIsDialogOpen(false)}
        brandId={brandId}
        aiFaqAssistantData={aiFaqAssistantData}
      />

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
