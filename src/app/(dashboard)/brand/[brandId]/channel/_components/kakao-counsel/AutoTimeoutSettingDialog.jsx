'use client'

import { useState } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Fade from '@mui/material/Fade'
import Grid from '@mui/material/Grid2'
import { Box } from '@mui/material'
import ButtonGroup from '@mui/material/ButtonGroup'

// Custom Components Imports
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import { useAlert } from '@/components/dialog/AlertTwc'
import { SelectTwc } from '@/components/forms/SelectTwc'

// Brand Components Imports
import InfoBox from '@brand/components/InfoBox'

// Local Imports
import ChannelRadioBox from '../ChannelRadioBox'
import {
  AUTO_END_TIME_HOUR_OPTIONS,
  AUTO_END_TIME_MINUTE_OPTIONS,
  USE_OPTIONS,
  AUTO_END_TIME_PRESETS,
  AUTO_END_APPLY_CRITERIA_OPTIONS,
  KAKAO_COUNSEL_AUTO_END_TIME_INFO
} from '../const'
import { DIALOG_WIDTH } from '@brand/config/sizeConfig'

// 시간 선택 버튼 컴포넌트
const TimePresetButton = ({ label, hour, minute, currentHour, currentMinute, onSelect }) => {
  const isSelected = currentHour === hour && currentMinute === minute

  return (
    <Button
      onClick={onSelect}
      sx={{
        backgroundColor: isSelected ? 'var(--mui-palette-primary-lightOpacity)' : 'transparent',
        flex: 1,
        whiteSpace: 'nowrap',
        minWidth: 'fit-content',
        px: 2
      }}
    >
      {label}
    </Button>
  )
}

/**
 * 카카오 상담톡 자동 종료 설정 다이얼로그
 */
const AutoTimeoutSettingDialog = ({ isOpen, onClose, channel }) => {
  const { open, handleClose } = useAlert(null, {
    isOpen,
    callbackEvent: onClose
  })

  const [autoEndUse, setAutoEndUse] = useState('unused')
  const [applyCriteria, setApplyCriteria] = useState('availableTime')
  const [applyTimeHour, setApplyTimeHour] = useState('0hours')
  const [applyTimeMinute, setApplyTimeMinute] = useState('0minutes')

  const isUsed = autoEndUse === 'used'

  const handleAutoEndUseChange = event => {
    setAutoEndUse(event.target.value)
  }

  const handleApplyCriteriaChange = event => {
    setApplyCriteria(event.target.value)
  }

  const handleApplyTimeHourChange = data => {
    if (data?.applyTimeHour) {
      setApplyTimeHour(data.applyTimeHour)
    }
  }

  const handleApplyTimeMinuteChange = data => {
    if (data?.applyTimeMinute) {
      setApplyTimeMinute(data.applyTimeMinute)
    }
  }

  const handlePresetSelect = (hour, minute) => {
    setApplyTimeHour(hour)
    setApplyTimeMinute(minute)
  }

  const handleSave = () => {
    // TODO: 자동 종료 시간 저장 API 호출
    console.log('자동 종료 시간 저장:', channel)
    handleClose()
  }

  return (
    <Dialog
      maxWidth='md' //900px
      fullWidth
      open={open}
      onClose={handleClose}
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
          <Grid container direction='row' spacing={2} sx={{ alignItems: 'flex-end' }}>
            <Grid size='grow'>
              <SelectTwc
                listData={{
                  id: 'applyTimeHour',
                  label: '자동종료 시간 설정 (채팅 가능 시간 내)',
                  data: AUTO_END_TIME_HOUR_OPTIONS
                }}
                fullWidth
                value={applyTimeHour}
                callbackData={handleApplyTimeHourChange}
                isDisabled={!isUsed}
                menuProps={{
                  PaperProps: {
                    sx: {
                      maxHeight: '348px'
                    }
                  }
                }}
              />
            </Grid>
            <Grid size='grow'>
              <SelectTwc
                listData={{
                  id: 'applyTimeMinute',
                  data: AUTO_END_TIME_MINUTE_OPTIONS
                }}
                fullWidth
                value={applyTimeMinute}
                callbackData={handleApplyTimeMinuteChange}
                isDisabled={!isUsed}
              />
            </Grid>
            <Grid size='grow'>
              <Box sx={{ height: '100%', display: 'flex', alignItems: 'flex-end' }}>
                <ButtonGroup
                  variant='outlined'
                  color='primary'
                  disabled={!isUsed}
                  sx={{ width: '100%', height: 'fit-content' }}
                >
                  {AUTO_END_TIME_PRESETS.map(preset => (
                    <TimePresetButton
                      key={preset.label}
                      label={preset.label}
                      hour={preset.hour}
                      minute={preset.minute}
                      currentHour={applyTimeHour}
                      currentMinute={applyTimeMinute}
                      onSelect={() => handlePresetSelect(preset.hour, preset.minute)}
                    />
                  ))}
                </ButtonGroup>
              </Box>
            </Grid>
          </Grid>
          <Grid size={12}>
            <InfoBox content={KAKAO_COUNSEL_AUTO_END_TIME_INFO} width='full' sx={{ marginTop: '24px' }} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
        <Button variant='tonal' color='secondary' onClick={handleClose}>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={handleSave}>
          저장
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AutoTimeoutSettingDialog
