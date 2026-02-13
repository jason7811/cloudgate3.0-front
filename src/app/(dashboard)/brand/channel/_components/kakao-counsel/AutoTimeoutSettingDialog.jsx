'use client'

import { useState, useEffect } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Fade from '@mui/material/Fade'
import Grid from '@mui/material/Grid2'

// Custom Components Imports
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import { AlertTwc } from '@/components/dialog/AlertTwc'
import { TimePresetSelector } from '@/components/forms/PresetSelector'

// API
import api from '@/api/brandApi'

// Brand Components Imports
import InfoBox from '@brand/components/InfoBox'
import { toastRefresh } from '@/utils/toast'

// Local Imports
import ChannelRadioBox from '../ChannelRadioBox'
import { USE_OPTIONS, AUTO_END_APPLY_CRITERIA_OPTIONS, KAKAO_COUNSEL_AUTO_END_TIME_INFO } from '../const'

/**
 * 카카오 상담톡 자동 종료 설정 다이얼로그
 */
const AutoTimeoutSettingDialog = ({ isOpen, onClose, channel, brandId }) => {
  const [autoEndUse, setAutoEndUse] = useState('unused')
  const [applyCriteria, setApplyCriteria] = useState('availableTime')
  const [applyTimeHour, setApplyTimeHour] = useState('0hours')
  const [applyTimeMinute, setApplyTimeMinute] = useState('0minutes')
  const [isSaveSuccessAlertOpen, setIsSaveSuccessAlertOpen] = useState(false)
  const isUsed = autoEndUse === 'used'

  useEffect(() => {
    // isOpen 이 true면 getKakaoAutoClose 호출
    if (!isOpen) return
    if (!brandId) return

    let mounted = true

    ;(async () => {
      try {
        const res = await api.channelLinkApi().getKakaoAutoClose({ brandId })
        const payload = res?.data ?? res
        console.log('getKakaoAutoClose payload:', payload)

        // use 값 정규화: true/false 또는 'used'|'unused' 등
        const normalizeUse = raw => {
          if (raw === true) return 'used'
          if (raw === false) return 'unused'
          if (typeof raw === 'string') {
            const lower = raw.toLowerCase()
            if (lower === 'used' || lower === 'true' || lower === '1') return 'used'
            return 'unused'
          }
          return 'unused'
        }

        if (!mounted) return

        const normalizedUse = normalizeUse(payload?.useWebChatAutoClose ?? payload?.use ?? payload?.enabled)
        setAutoEndUse(normalizedUse)

        if (typeof payload?.includingNonWorkingHours === 'boolean') {
          setApplyCriteria(payload.includingNonWorkingHours ? 'includingNonWorkingHours' : 'availableTime')
        } else {
          setApplyCriteria(payload?.applyCriteria ?? payload?.apply_criteria ?? 'availableTime')
        }

        const durationMinutes =
          payload?.autoCloseDuration ??
          payload?.auto_close_duration ??
          payload?.timeoutMinutes ??
          payload?.timeoutMin ??
          payload?.timeout ??
          0

        const timeoutSec = Number(durationMinutes || 0) * 60
        const hours = Math.floor(timeoutSec / 3600)
        const minutes = Math.floor((timeoutSec % 3600) / 60)
        setApplyTimeHour(`${hours}hours`)
        setApplyTimeMinute(`${minutes}minutes`)
      } catch (err) {
        console.error('getKakaoAutoClose error:', err)
      }
    })()

    return () => {
      mounted = false
    }
  }, [isOpen, channel, brandId])

  const handleAutoEndUseChange = event => {
    console.log('handleAutoEndUseChange', event.target.value)
    setAutoEndUse(event.target.value)
  }

  const handleApplyCriteriaChange = event => {
    console.log('handleApplyCriteriaChange', event.target.value)
    setApplyCriteria(event.target.value)
  }

  // 통합된 시간 변경 핸들러 - SelectTwc와 프리셋 모두 동일한 데이터 형태 사용
  const handleTimeChange = data => {
    if (data?.applyTimeHour) {
      setApplyTimeHour(data.applyTimeHour)
    }

    if (data?.applyTimeMinute) {
      setApplyTimeMinute(data.applyTimeMinute)
    }
  }

  const handleSave = () => {
    // TODO: 자동 종료 시간 저장 API 호출
    console.log('자동 종료 시간 저장:', channel)
    // TODO: 저장하면 소켓으로 (body.data.name === 'KAKAO_TALK'||'NAVER_TALK') && body.accountIds.indexOf(this.getAccountId) !== -1 조건일 경우 새로고침 토스트 띄움
    toastRefresh('카카오톡 상담톡 설정이 변경되었습니다. 새로고침 하시면 변경된 설정으로 사용 가능합니다.')
    setIsSaveSuccessAlertOpen(true)
  }

  return (
    <Dialog
      maxWidth='sm' //650px
      fullWidth
      open={isOpen}
      onClose={onClose}
      TransitionComponent={Fade}
    >
      <CustomDialogTitle title='자동 종료 설정' subtitle='카카오 상담톡 자동 종료 시간을 설정합니다.' />
      <DialogContent sx={{ px: 11, py: 6 }}>
        <Grid container direction='column'>
          <ChannelRadioBox
            title='상담 자동 종료 시간 사용 설정'
            options={USE_OPTIONS}
            value={autoEndUse}
            onChange={handleAutoEndUseChange}
            name='auto-end-use-radio-group'
          />
          <ChannelRadioBox
            title='적용 기준'
            options={AUTO_END_APPLY_CRITERIA_OPTIONS}
            value={applyCriteria}
            onChange={handleApplyCriteriaChange}
            name='apply-criteria-radio-group'
            disabled={!isUsed}
          />

          {/* 자동 종료 시간 설정 section */}
          <TimePresetSelector
            applyTimeHour={applyTimeHour}
            applyTimeMinute={applyTimeMinute}
            isUsed={isUsed}
            onTimeChange={handleTimeChange}
          />
          <Grid size={12}>
            <InfoBox content={KAKAO_COUNSEL_AUTO_END_TIME_INFO} width='full' sx={{ marginTop: '24px' }} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
        <Button variant='tonal' color='secondary' onClick={onClose}>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={handleSave}>
          저장
        </Button>
      </DialogActions>
      <AlertTwc
        message='저장되었습니다.'
        isOpen={isSaveSuccessAlertOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={() => {
          setIsSaveSuccessAlertOpen(false)
          onClose?.()
        }}
      />
    </Dialog>
  )
}

export default AutoTimeoutSettingDialog
