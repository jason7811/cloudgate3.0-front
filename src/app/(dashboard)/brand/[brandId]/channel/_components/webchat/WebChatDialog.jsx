import { useState } from 'react'

import { Box } from '@mui/material'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Fade from '@mui/material/Fade'
import Grid from '@mui/material/Grid2'

import CustomDialogTitle from '@/components/BaseDialog/CustomDialogTitle'
import { useAlert } from '@/components/AlertTwc'
import ProgressBox from '@/components/ProgressBox/ProgressBox'

import { UseSettingView, AutoEndSettingView, SDKPushAlarmView } from './view'

// ProgressBox 아이템 정의
const progressItems = [
  {
    icon: 'tabler-settings',
    text: '사용 설정'
  },
  {
    icon: 'tabler-checkbox',
    text: '상담 자동종료시간 설정'
  },
  {
    icon: 'tabler-bell-ringing',
    text: '네이티브 SDK 푸시 알림 설정'
  }
]

const WebChatDialog = ({ isOpen, onClose, status, isLinked, isEnabled }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [use, setUse] = useState('unused')
  const [isSDKPushAlarmValid, setIsSDKPushAlarmValid] = useState(true)

  const handleUseChange = event => {
    setUse(event.target.value)
  }

  const handleNext = () => {
    if (currentStep < progressItems.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const { open, handleClose } = useAlert(null, {
    isOpen,
    callbackEvent: onClose
  })

  // 단계에 따른 내용 결정
  const getContent = () => {
    if (!isLinked) {
      return <Typography variant='body1'>연동 전 상태입니다.</Typography>
    }

    switch (currentStep) {
      case 0:
        return <UseSettingView value={use} onChange={handleUseChange} />
      case 1:
        return <AutoEndSettingView />
      case 2:
        return <SDKPushAlarmView onValidationChange={setIsSDKPushAlarmValid} />
      default:
        return <UseSettingView value={use} onChange={handleUseChange} />
    }
  }

  const content = getContent()
  const isUsed = use === 'used'
  const isFirstStep = currentStep === 0
  const isLastStep = currentStep === progressItems.length - 1

  return (
    <Dialog
      maxWidth={false}
      open={open}
      onClose={handleClose}
      disableEnforceFocus
      TransitionComponent={Fade}
      PaperProps={{
        sx: {
          width: '900px'
        }
      }}
    >
      <CustomDialogTitle title='웹챗/챗봇' subtitle='웹챗/챗봇 설정을 합니다.' />
      <DialogContent sx={{ px: 11, py: 11 }}>
        <Grid container spacing={4}>
          {/* 왼쪽: ProgressBox */}
          <Grid size={4}>
            <ProgressBox items={progressItems} currentStep={currentStep} />
          </Grid>

          {/* 오른쪽: 컨텐츠 영역 */}
          <Grid size={8} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Box sx={{ py: 2, flex: 1 }}>{content}</Box>
            <DialogActions sx={{ justifyContent: 'space-between', padding: '0px', mt: 'auto' }}>
              <Button variant='tonal' color='secondary' disabled={isFirstStep || !isUsed} onClick={handlePrevious}>
                <i className='tabler-arrow-left text-[16px]' />
                이전
              </Button>
              <Button
                variant='contained'
                color='primary'
                disabled={isLastStep && !isSDKPushAlarmValid}
                onClick={isLastStep || (!isUsed && isFirstStep) ? handleClose : handleNext}
              >
                {/* 웹챗 사용 안 함 / 마지막 step일 경우 저장, 이외에는 다음 버튼 */}
                {isLastStep ? (
                  '저장'
                ) : isUsed ? (
                  <>
                    다음
                    <i className='tabler-arrow-right text-[16px]' />
                  </>
                ) : (
                  '저장'
                )}
              </Button>
            </DialogActions>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  )
}

export default WebChatDialog
