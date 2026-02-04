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
import ChannelRadioBox from '@/app/(dashboard)/brand/channel/_components/ChannelRadioBox'

// /* brand API Imports */
import api from '@/api/brandApi'

// Local Imports
import { UseSettingView, AutoEndSettingView, SDKPushAlarmView } from './view'
import { WEBCHAT_DIALOG_PROGRESS_ITEMS } from '../const'

const WebChatDialog = ({ isOpen, onClose, webChatConfig = {}, brandId }) => {
  const { loading = false, settings = null, autoClose = null, pushSettings = null } = webChatConfig || {}

  const [currentStep, setCurrentStep] = useState(0)
  // 기존은 문자열 'true'|'false' 방식 유지
  const [use, setUse] = useState('false')
  const [isSDKPushAlarmValid, setIsSDKPushAlarmValid] = useState(true)

  // settings에서 사용값을 안정적으로 추출/정규화
  const normalizeSettingUse = s => {
    if (!s) return 'unused'
    // payload could be wrapper { dataJson: {...}, data: "...", ... } or plain object
    const payload = s?.dataJson ?? s?.data ?? s

    // 1) If dataJson exists and has use (boolean)
    if (s?.dataJson && typeof s.dataJson.use === 'boolean') {
      return s.dataJson.use ? 'used' : 'unused'
    }

    // 2) If data is a JSON string, try to parse it and check parsed.use
    if (typeof s?.data === 'string') {
      try {
        const parsed = JSON.parse(s.data)
        if (typeof parsed?.use === 'boolean') return parsed.use ? 'used' : 'unused'
      } catch (err) {
        // parse 실패 시 무시
      }
    }

    // 3) If payload has direct use boolean or string
    if (typeof payload?.use === 'boolean') return payload.use ? 'used' : 'unused'
    if (typeof payload?.use === 'string') {
      const lower = payload.use.toLowerCase()
      if (lower === 'used' || lower === 'true' || lower === '1') return 'used'
      return 'unused'
    }

    // 4) fallback: try other keys commonly used
    const raw = payload?.useWebChat ?? payload?.useWebChatAutoClose ?? payload?.enabled
    if (raw === true || raw === 'used' || raw === 'true' || raw === '1') return 'used'

    return 'unused'
  }

  useEffect(() => {
    if (!isOpen) return

    const normalized = normalizeSettingUse(settings)
    setUse(normalized)
  }, [settings, isOpen])

  const handleDialogClose = action => {
    onClose({
      step: currentStep,
      action,
      use: use === 'used' // 부모/저장용은 boolean으로 전달
    })
  }

  // RadioGroup onChange로 들어오는 event.target.value는 'used' 또는 'unused' 입니다.
  // event가 직접 value로 넘어올 수도 있으므로 두 경우 모두 처리합니다.
  const handleUseChange = event => {
    // RadioGroup onChange passes event; event.target.value is typically 'used' or 'unused'
    const val = event?.target?.value ?? event
    if (typeof val === 'boolean') {
      setUse(val ? 'used' : 'unused')
      return
    }
    const str = String(val)
    setUse(str === 'used' ? 'used' : 'unused')
  }

  const handleNext = () => {
    if (currentStep === 0) {
      // 초기값과 비교 (normalizeSettingUse 반환도 'used'|'unused'으로 설계되어 있음)
      const initialUse = normalizeSettingUse(settings)
      if (use !== initialUse) {
        try {
          if (!brandId) return
          const Data = {
            brandId: brandId,
            sendData: {
              use: use === 'used' // API는 boolean을 기대하므로 변환
            }
          }
          api.channelLinkApi().saveWebchatSettings(Data)
        } catch (error) {
          console.log('채널 리스트 조회 실패', error)
        }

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

  // 단계에 따른 내용 결정 — 여기서 각 child에 initialConfig와 parentIsUsed를 전달
  const getContent = () => {
    console.log('getContent  use =>', use)
    console.log('getContent  currentStep =>', currentStep)

    // parentIsUsed: 부모(웹챗 전체 사용) 기준. AutoEndSettingView는 이 값을 보고
    // 사용안함이면 적용 기준을 비활성화 해야 함.
    const parentIsUsed = use === 'used'

    switch (currentStep) {
      case 0:
        // UseSettingView에도 settings값(원본) 전달하면 뷰가 현재값을 렌더링/편집하기 편합니다.
        return <UseSettingView value={use} onChange={handleUseChange} initialConfig={settings?.data ?? settings} />
      case 1:
        // AutoEndSettingView: initialConfig은 autoClose.data 또는 autoClose 자체
        return (
          <AutoEndSettingView
            initialConfig={autoClose?.data ?? autoClose ?? null}
            onChange={payload => {
              // payload = { use, applyCriteria, timeoutSec }
              // 부모에서 저장/로직이 필요하면 처리
              console.log('AutoEndSettingView changed ->', payload)
            }}
            parentIsUsed={parentIsUsed}
          />
        )
      case 2:
        return (
          <SDKPushAlarmView
            initialConfig={pushSettings?.data ?? pushSettings ?? null}
            onValidationChange={setIsSDKPushAlarmValid}
          />
        )
      default:
        return <UseSettingView value={use} onChange={handleUseChange} initialConfig={settings?.data ?? settings} />
    }
  }

  const content = getContent()
  const isUsed = use === 'used'
  const isFirstStep = currentStep === 0
  const isLastStep = currentStep === WEBCHAT_DIALOG_PROGRESS_ITEMS.length - 1

  if (loading) return <div>로딩 중...</div>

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
                onClick={isLastStep || (!isUsed && isFirstStep) ? () => handleDialogClose('save') : handleNext}
              >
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
