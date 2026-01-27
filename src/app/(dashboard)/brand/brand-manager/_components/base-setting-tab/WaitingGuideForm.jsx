'use client'

/* React Imports */
import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

/* MUI Imports */
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import FormControlLabel from '@mui/material/FormControlLabel'
import RadioGroup from '@mui/material/RadioGroup'
import Radio from '@mui/material/Radio'

/* Core Components Imports */
import CustomTextField from '@core/components/mui/TextField'

/* Custom Components Imports */
import BaseTitleCard from '@/@brand/components/BaseTitleCard'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'

/* Constants Imports */
import { WAITING_GUIDE_ENABLED_TOOLTIP_CONTENTS } from '@/app/(dashboard)/brand/brand-manager/_components/shared'

/* brand API Imports */
import api from '@/api/brandApi'

const WaitingGuideForm = ({ waitingGuide }) => {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')

  const [waitingGuideEnabled, setWaitingGuideEnabled] = useState('disabled')
  const [waitingGuideMessage, setWaitingGuideMessage] = useState('대기 인원은 {n}명입니다. 잠시 기다려 주세요!')
  const [successDialogOpen, setSuccessDialogOpen] = useState(false) // 등록 성공

  useEffect(() => {
    console.log('waitingGuide -> ', waitingGuide)
    if (waitingGuide) {
      // setOriginalSettingData(waitingGuide)
      setWaitingGuideEnabled(waitingGuide ? 'enabled' : 'disabled')
    }
  }, [waitingGuide])

  const handleSave = () => {
    console.log('저장. waitingGuideEnabled -> ', waitingGuideEnabled)
    const Data = {
      brandId: brandId,
      sendData: {
        use: waitingGuideEnabled === 'disabled' ? false : true
      }
    }
    api
      .brandManagement()
      .saveWaitNoticeSettings(Data)
      .then(res => {
        try {
          if (res.status === 200) {
            setSuccessDialogOpen(true)
          }
        } catch (e) {
          console.log(e)
        }
      })
      .catch(err => {
        console.error('상담 대기 안내 설정 저장 error ->', err)
      })
  }

  const handleChange = event => {
    console.log('waitingGuideEnabled -> ', event.target.value)
    setWaitingGuideEnabled(event.target.value)
  }

  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false)
  }

  return (
    <BaseTitleCard
      title='상담 대기 안내 설정'
      subtitle={`채팅 상담 운영 시 상담 요청에 대기 인원이 있을 경우 상담 채널에 안내 메시지를 전송할 수 있습니다.\n사용으로 설정 시 상담 채널(웹챗/챗봇, 카카오톡 상담톡, 네이버톡톡, 이메일)에 안내 메시지가 자동으로 전송됩니다.`}
      onSave={handleSave}
      showSaveButton={true}
    >
      <Grid size={{ xs: 12 }}>
        <RadioGroup
          row
          aria-label='controlled'
          name='controlled'
          value={waitingGuideEnabled}
          onChange={handleChange}
          sx={{ gap: 3 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FormControlLabel value='enabled' control={<Radio />} label='사용' sx={{ mr: 0 }} />
            <InfoTooltip content={WAITING_GUIDE_ENABLED_TOOLTIP_CONTENTS} />
          </Box>
          <FormControlLabel value='disabled' control={<Radio />} label='사용 안 함' />
        </RadioGroup>
      </Grid>
      <Grid size={{ xs: 12 }}>
        <CustomTextField
          fullWidth
          labelText='대기 안내 메시지'
          placeholder='대기 인원은 {n}명입니다. 잠시 기다려 주세요!'
          value={waitingGuideMessage}
          disabled={waitingGuideEnabled === 'disabled'}
        />
      </Grid>
      {/* 등록 완료 알림 */}
      <AlertTwc
        title=''
        message='상담 운영 일정이 저장되었습니다.'
        isOpen={successDialogOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleSuccessDialogClose}
      />
    </BaseTitleCard>
  )
}

export default WaitingGuideForm
