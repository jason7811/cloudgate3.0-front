'use client'

import { useState, useEffect } from 'react'

// MUI Imports
import { Box } from '@mui/material'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Fade from '@mui/material/Fade'
import Grid from '@mui/material/Grid2'

// Custom Components Imports
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import ProgressBox from '@/components/display/ProgressBox/ProgressBox'

// Local Imports
import { UseSettingView, AutoEndSettingView, SDKPushAlarmView } from './view'
import { WEBCHAT_DIALOG_PROGRESS_ITEMS } from '../const'

const WebChatDialog = ({ isOpen, onClose, status, isLinked, isEnabled }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [use, setUse] = useState('false')
  const [isSDKPushAlarmValid, setIsSDKPushAlarmValid] = useState(true)

  useEffect(() => {
    if (!isOpen) return
    setUse(isEnabled ? 'true' : 'false')
  }, [isEnabled, isOpen])

  // const handleUseChange = event => {
  //   setUse(event.target.value === true || event.target.value === 'true')
  // }

  const handleDialogClose = action => {
    onClose({
      step: currentStep,
      action, // 'cancel' | 'save' | 'next'
      use
    })
  }

  const handleUseChange = event => {
    console.log('handleUseChange', event.target.value)
    setUse(event.target.value)
  }

  const handleNext = () => {
    if (currentStep === 0) {
      if (use !== isEnabled) {
        console.log('API 호출 후 다음 이동')

        // await updateUseAPI(use)

        setCurrentStep(prev => prev + 1)
        return
      }
    }

    if (currentStep < WEBCHAT_DIALOG_PROGRESS_ITEMS.length - 1) {
      setCurrentStep(prev => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  // 단계에 따른 내용 결정
  const getContent = () => {
    if (!isLinked) {
      return <Typography variant='body1'>연동 전 상태입니다.</Typography>
    }

    console.log('getContent  use =>', use)
    console.log('getContent  currentStep =>', currentStep)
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
  const isUsed = use === 'true'
  const isFirstStep = currentStep === 0
  const isLastStep = currentStep === WEBCHAT_DIALOG_PROGRESS_ITEMS.length - 1

  return (
    <Dialog
      maxWidth='md' // 900px
      fullWidth
      open={isOpen}
      onClose={onClose}
      TransitionComponent={Fade}
    >
      <CustomDialogTitle title='웹챗' subtitle='웹챗 관련 주요 설정을 관리할 수 있습니다.' />
      <DialogContent sx={{ px: 11, py: 11 }}>
        <Grid container spacing={4}>
          {/* 왼쪽: ProgressBox */}
          <Grid size={4}>
            <ProgressBox items={WEBCHAT_DIALOG_PROGRESS_ITEMS} currentStep={currentStep} />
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
                // onClick={isLastStep || (!isUsed && isFirstStep) ? onClose : handleNext}
                onClick={isLastStep || (!isUsed && isFirstStep) ? () => handleDialogClose('save') : handleNext}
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
