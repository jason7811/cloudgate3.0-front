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
  const [initialApplyTimeHour, setInitialApplyTimeHour] = useState('0hours')
  const [initialApplyTimeMinute, setInitialApplyTimeMinute] = useState('0minutes')
  const [isSaveSuccessAlertOpen, setIsSaveSuccessAlertOpen] = useState(false)
  const [isInvalidTimeAlertOpen, setIsInvalidTimeAlertOpen] = useState(false)
  const isUsed = autoEndUse === 'used'

  useEffect(() => {
    // isOpen 이 true면 getKakaoAutoClose 호출
    if (!isOpen) return
    if (!brandId) return

    let mounted = true

    ;(async () => {
      try {
        // 카카오 / 네이버 구분: 전달된 channel.channelType에 따라 적절한 API 호출
        const channelType = channel?.channelType ?? ''
        const channelApi = api.channelLinkApi()

        const res =
          channelType === 'naver_talk'
            ? await channelApi.getNaverAutoClose({ brandId })
            : await channelApi.getKakaoAutoClose({ brandId })

        const payload = res?.data ?? res
        // getKakaoAutoClose payload parsed

        // 응답에 customOptionJson (우선) 또는 customOption (JSON 문자열)을 포함할 수 있음
        let option = null
        if (payload == null) {
          option = null
        } else if (payload.customOptionJson) {
          option = payload.customOptionJson
        } else if (payload.customOption) {
          try {
            option = JSON.parse(payload.customOption)
          } catch (e) {
            option = null
          }
        } else {
          // fallback: 직접 값이 payload에 있는 경우
          option = payload
        }

        if (!mounted) return

        // option이 없으면 기본값 사용
        const useValue = option?.use ?? false
        setAutoEndUse(useValue ? 'used' : 'unused')

        const includingNonWorking = option?.includingNonWorkingHours ?? false
        setApplyCriteria(includingNonWorking ? 'includingNonWorkingHours' : 'availableTime')

        const durationMinutes = Number(option?.autoCloseDuration ?? 0)
        const timeoutSec = durationMinutes * 60
        const hours = Math.floor(timeoutSec / 3600)
        const minutes = Math.floor((timeoutSec % 3600) / 60)
        const hoursStr = `${hours}hours`
        const minutesStr = `${minutes}minutes`
        setApplyTimeHour(hoursStr)
        setApplyTimeMinute(minutesStr)
        // 초기값 저장 (revert 용도)
        setInitialApplyTimeHour(hoursStr)
        setInitialApplyTimeMinute(minutesStr)
      } catch (err) {
        // ignore fetch error
      }
    })()

    return () => {
      mounted = false
    }
  }, [isOpen, channel, brandId])

  const handleAutoEndUseChange = event => {
    setAutoEndUse(event.target.value)
  }

  const handleApplyCriteriaChange = event => {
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

  const handleSave = async () => {
    // 자동 종료 시간 저장 API 호출
    if (!brandId) return

    // 시간 문자열에서 숫자 추출
    const hours = Number(String(applyTimeHour || '').replace(/[^0-9]/g, '')) || 0
    const minutes = Number(String(applyTimeMinute || '').replace(/[^0-9]/g, '')) || 0
    const totalMinutes = hours * 60 + minutes

    // validation: 최소 10분, 최대 24시간(1440분)
    if (totalMinutes < 10 || totalMinutes > 1440) {
      // invalid: show alert and revert to previous values
      setIsInvalidTimeAlertOpen(true)
      setApplyTimeHour(initialApplyTimeHour)
      setApplyTimeMinute(initialApplyTimeMinute)
      return
    }

    const useBoolean = isUsed
    const includingNonWorkingHours = applyCriteria === 'includingNonWorkingHours'

    const payload = {
      use: useBoolean,
      autoCloseDuration: totalMinutes,
      includingNonWorkingHours
    }

    try {
      const channelApi = api.channelLinkApi()
      if (channel?.channelType === 'naver_talk') {
        await channelApi.setNaverAutoClose({ brandId, sendData: payload })
        toastRefresh('네이버 톡톡 자동종료 설정이 변경되었습니다. 새로고침 하시면 변경된 설정으로 사용 가능합니다.')
      } else {
        await channelApi.setKakaoAutoClose({ brandId, sendData: payload })
        toastRefresh('카카오톡 상담톡 설정이 변경되었습니다. 새로고침 하시면 변경된 설정으로 사용 가능합니다.')
      }
      setIsSaveSuccessAlertOpen(true)
    } catch (err) {
      // failure ignored for now
    }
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
      <AlertTwc
        message={`상담 자동종료 시간 제한에 맞지 않습니다.\n자동종료 시간은 최소 10분 ~ 최대 24시간입니다.\n재 설정 후 다시 시도해주세요.`}
        isOpen={isInvalidTimeAlertOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={() => {
          setIsInvalidTimeAlertOpen(false)
        }}
      />
    </Dialog>
  )
}

export default AutoTimeoutSettingDialog
