'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

/* Mui Imports */
import Grid from '@mui/material/Grid2'
import { Box, Button, Typography } from '@mui/material'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Fade from '@mui/material/Fade'
import { Controller, useForm } from 'react-hook-form'
import DialogActions from '@mui/material/DialogActions'
import { RadioGroup, Radio } from '@mui/material'

/* Custom Components Imports */
import InfoBox from '@brand/components/InfoBox'
import { AssistantCard } from './AssistantCard'
import { AddBoxButton } from '@brand/components'
import { NoContentCard } from '@/components/cards/NoContentCard'
import AddAssistantDialog from './AddAssistantDialog'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import CustomTextField from '@core/components/mui/TextField'
import RadioBox from '@/components/forms/RadioBox/RadioBox'
import { useBrandName } from '@components/navigation/TitleHeader/hooks/useBrandName'
import ChannelRadioBox from '@/app/(dashboard)/brand/channel/_components/ChannelRadioBox'

/* brand API Imports */
import api from '@/api/brandApi'

/* Constants Imports */
import { AI_FAQ_INFO_BOX_CONTENT } from '../faq-assistant-tab/shared/const'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

const AiFaq = () => {
  const { setValue, getValues, control } = useForm({
    defaultValues: {
      brandName: ''
    }
  })

  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')

  const [aiFaqAssistantData, setAiFaqAssistantData] = useState([])
  const [brandCustomOptionMap, setBrandCustomOptionMap] = useState({})

  const [selectedAssistantId, setSelectedAssistantId] = useState(null)
  const [useAssistant, setUseAssistant] = useState(null)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [successDialogOpen, setSuccessDialogOpen] = useState(false)
  const [deleteCompleteDialogOpen, setDeleteCompleteDialogOpen] = useState(false)
  const [settingDialogOpen, setSettingDialogOpen] = useState(false)

  setValue('brandName', useBrandName(brandId))

  // 사용 설정 라디오 옵션 (공통)
  const USE_OPTIONS = [
    { value: true, label: '사용' },
    { value: false, label: '사용 안 함' }
  ]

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

        if (payload) {
          try {
            setAiFaqAssistantData(payload.assistances || [])
            setBrandCustomOptionMap(payload.brandCustomOptionMap || {})

            // 설정
            setUseAssistant(true)
            setSelectedAssistantId(payload.brandCustomOptionMap.customOptionJson.useAssistanceId)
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
      const Data = {
        assistantId: selectedAssistantId
      }

      api
        .faqAssistantApi()
        .deleteAIFaqAssistants(Data)
        .then(res => {
          setSuccessDialogOpen(true)
        })
        .catch(err => console.error('어시스턴트 삭제 실패:', err))
    } catch (error) {
      console.error('어시스턴트 삭제 실패:', error)
      // TODO: 실패 안내 UI (toast, alert 등)
    } finally {
      setSelectedAssistantId(null)
    }
  }

  const handleSuccessDialogClose = () => {
    console.log('등록되었습니다. 확인 클릭')
    setSuccessDialogOpen(false)
  }

  const handleDeleteCompleteDialogClose = () => {
    console.log('삭제되었습니다. 확인 클릭')
    setDeleteCompleteDialogOpen(false)
  }

  const handleSettingsAssistant = () => {
    console.log('어시스턴트 설정하기 버튼 클릭 => 화면이동')
    setSettingDialogOpen(true)
  }

  const handleSettingsDialogClose = () => {
    console.log('어시스턴트 설정 닫기 버튼 클릭 => 팝업닫음')
    setSettingDialogOpen(false)
  }

  const cancleSettingsAssistant = () => {
    console.log('어시스턴트 설정 취소 버튼 클릭 => 팝업닫음')
    setSettingDialogOpen(false)
  }

  const saveSettingsAssistant = () => {
    const option = {
      use: useAssistant,
      useAssistanceId: selectedAssistantId
    }

    const Data = {
      definitionName: 'ASSISTANCE',
      data: JSON.stringify(option)
    }

    // const option = {
    //   use: this.useFaq,
    //   useAssistanceId: setAssistanceId
    // }
    // const params = {
    //   definitionName: 'ASSISTANCE',
    //   data: JSON.stringify(option)
    // }

    console.log('어시스턴트 설정 저장 버튼 클릭 => 설정저장 Data ->', Data)

    api
      .faqAssistantApi()
      .saveAIAssistantSettings(brandCustomOptionMap.customOptionId, Data)
      .then(res => {
        try {
          if (res.status !== 200) {
            console.log('설정저장에 실패하였습니다.')
          } else {
            setSettingDialogOpen(false)
            setSuccessDialogOpen(true)
          }
        } catch (e) {
          console.log(e)
        }
      })
      .catch(err => console.error('faqAssistantApi: getAIFaqSettings error ->', err))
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
            <Button
              variant='outlined'
              color='primary'
              onClick={handleSettingsAssistant}
              size='small'
              sx={{ alignSelf: 'flex-end', mb: 2 }}
            >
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

      {/* 등록 완료 알림 */}
      <AlertTwc
        title=''
        message='등록되었습니다.'
        isOpen={successDialogOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleSuccessDialogClose}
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
        isOpen={deleteCompleteDialogOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleDeleteCompleteDialogClose}
      />

      <>
        <Dialog
          maxWidth='sm' // 650px
          fullWidth
          open={settingDialogOpen}
          onClose={handleSettingsDialogClose}
          TransitionComponent={Fade}
        >
          <CustomDialogTitle title={'어시스턴트 설정'} />
          <DialogContent sx={{ px: 11, pb: 6, textAlign: 'left' }}>
            <Grid container spacing={4} sx={{ display: 'flex', flexDirection: 'column' }}>
              {/* 지점명 */}
              <Grid size={{ xs: 12 }}>
                <Controller
                  name='brandName'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      labelText='지점명'
                      placeholder='지점명을 입력하세요.'
                      disabled
                      readOnly
                      value={field.value || ''}
                    />
                  )}
                />
              </Grid>
              {/* 서비스 이용 */}
              <ChannelRadioBox
                title='서비스 이용'
                options={USE_OPTIONS}
                value={useAssistant}
                onChange={e => setUseAssistant(e.target.value)}
              />
              {/* 어시스턴트 */}
              <Typography variant='h6' color={'text.primary'}>
                어시스턴트
              </Typography>
              <RadioGroup
                name='counsel-registration-group'
                value={selectedAssistantId}
                onChange={e => setSelectedAssistantId(e.target.value)}
                sx={{ display: 'block' }}
              >
                <Grid container columnSpacing={'24px'} direction='column' rowSpacing={2}>
                  {/* <RadioBox value='used' label='사용' control={<Radio />} />
                  <RadioBox value='unused' label='미사용' control={<Radio />} /> */}
                  {aiFaqAssistantData.map(option => (
                    <Grid key={option.id}>
                      <RadioBox value={option.id} label={option.name} control={<Radio />} />
                    </Grid>
                  ))}
                </Grid>
              </RadioGroup>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'center', px: 11, pb: 6, textAlign: 'center' }}>
            <Button variant='tonal' color='secondary' onClick={cancleSettingsAssistant}>
              취소
            </Button>
            <Button variant='contained' color='primary' onClick={saveSettingsAssistant}>
              저장
            </Button>
          </DialogActions>
        </Dialog>
      </>
    </Grid>
  )
}

export default AiFaq
