'use client'

import { useState, useEffect } from 'react'

/* MUI Imports */
import Grid from '@mui/material/Grid2'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import { Radio, FormGroup, FormControlLabel, Switch } from '@mui/material'
import RadioGroup from '@mui/material/RadioGroup'

import { generateTimeOptions } from '@/utils/formatters'

/* Core Components Imports */
import CustomTextField from '@core/components/mui/TextField'

/* Custom Components Imports */
import DoubleSelect from '@/components/forms/CustomSelect/DoubleSelect'
import RadioBox from '@/components/forms/RadioBox/RadioBox'
import StyledRadioBox from '@/components/forms/RadioBox/styled/styledRadioBox'
import BaseTitleCard from '@/@brand/components/BaseTitleCard'
import ScheduleForm from '@/components/forms/ScheduleForm'

/* brand API Imports */
import api from '@/api/brandApi'

// 운영 시간 옵션 생성 (00:00 ~ 23:55, 5분 단위)
const timeOptions = generateTimeOptions({ interval: 5 })

// 기본 스케줄 값: 월~토 체크, 09:00~18:00, 24시간 운영 off
const defaultSchedule = [
  {
    id: 1,
    days: 'mon,tue,wed,thu,fri,sat',
    startTime: '09:00',
    endTime: '18:00',
    is24Hours: false,
    anchorEl: null
  }
]

// 기본 점심 시간 설정
const defaultLunchTime = {
  startTime: '12:00',
  endTime: '13:00',
  anchorEl: null
}

const DAY_CODE_REVERSE_MAP = {
  mon: 'MONDAY',
  tue: 'TUESDAY',
  wed: 'WEDNESDAY',
  thu: 'THURSDAY',
  fri: 'FRIDAY',
  sat: 'SATURDAY',
  sun: 'SUNDAY'
}

const ConsultingScheduleForm = ({ brandId, workSchedule }) => {
  // useConsultingSchedule 로직 통합
  const [schedules, setSchedules] = useState(defaultSchedule)
  const [counselRegistration, setCounselRegistration] = useState('false')
  const [operationType, setOperationType] = useState('all') // 'all': 운영 일정 외 상담 전환, 'schedule': 운영 일정 외 상담 전환 안 함
  const [lunchTime, setLunchTime] = useState(defaultLunchTime)
  const [redirectUrl, setRedirectUrl] = useState('')
  const [lunchBlockEnabled, setLunchBlockEnabled] = useState(false)

  const handleLunchTimeChange = (type, time) => {
    setLunchTime(prev => ({
      ...prev,
      [type === 'start' ? 'startTime' : 'endTime']: time,
      ...(type === 'end' && { anchorEl: null })
    }))
  }

  const handleLunchMenuToggle = event => {
    setLunchTime(prev => ({
      ...prev,
      anchorEl: event ? event.currentTarget : null
    }))
  }

  useEffect(() => {
    // console.log('workSchedule ->', workSchedule)
    if (workSchedule) {
      setSchedules(workSchedule.workingScheduleList ?? defaultSchedule)
      setCounselRegistration(workSchedule.outOfWorkingStatus ? 'true' : 'false')
      setOperationType(workSchedule.useOvertimeMessage ? 'all' : ('schedule' ?? 'all'))
      // lunch가 { enabled: false }만 올 수 있어서 defaultLunchTime과 머지해 startTime/endTime 보장
      setLunchTime({ ...defaultLunchTime, ...workSchedule.lunch })
      setRedirectUrl(workSchedule.overtimeForwardMessageUrl ?? '')
      setLunchBlockEnabled(workSchedule.lunch?.enabled ?? false)
    }
  }, [workSchedule])

  const handleSave = () => {
    if (!Array.isArray(schedules)) return

    const workingScheduleViews = []

    // 요일별 근무시간
    schedules.forEach(schedule => {
      if (!schedule.days) return

      const days = schedule.days.split(',').filter(Boolean)

      days.forEach(day => {
        const workingType = DAY_CODE_REVERSE_MAP[day]
        if (!workingType) return

        const isAllDay = schedule.is24Hours

        workingScheduleViews.push({
          workingType,
          startTime: isAllDay ? '00:00:00' : `${schedule.startTime}:00`,
          endTime: isAllDay ? '23:59:59' : `${schedule.endTime}:00`
        })
      })
    })

    // 점심시간 (LUNCH)
    if (workSchedule.lunch?.enabled) {
      const { startTime, endTime } = workSchedule.lunch

      if (startTime && endTime) {
        workingScheduleViews.push({
          workingType: 'LUNCH',
          startTime: `${startTime}:00`,
          endTime: `${endTime}:00`
        })
      }
    }

    // payload 구성
    const sendData = {
      brandId,
      outOfWorkingStatus: counselRegistration === 'true' ? true : (false ?? false),
      workingScheduleViews,
      overtimeForwardId: workSchedule.overtimeForwardId ?? null,
      overtimeForwardData: JSON.stringify({
        USE_OVERTIME_FORWARD_MESSAGE: operationType === 'all',
        OVERTIME_FORWARD_MESSAGE_URL: redirectUrl ?? ''
      })
    }

    api.brandManagement().saveConsultationSchedule({
      brandId,
      sendData
    })
  }

  return (
    <BaseTitleCard
      title='상담 운영 일정'
      subtitle='채팅 상담 운영 일정을 설정합니다. (웹챗/챗봇, 카카오톡 상담톡, 네이버톡톡, 이메일)'
      onSave={handleSave}
      showSaveButton={true}
    >
      <ScheduleForm initialSchedules={workSchedule.workingScheduleList} onSchedulesChange={setSchedules} />

      <Grid size={{ xs: 12 }}>
        <RadioGroup
          name='counsel-registration-group'
          value={counselRegistration}
          onChange={e => setCounselRegistration(e.target.value)}
          sx={{ display: 'block' }}
        >
          <Grid container columnSpacing={'24px'}>
            <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
              <RadioBox
                value='true'
                label='상담 접수'
                caption='일정 외 접수된 고객 문의 채팅 상담데스크 인입.'
                control={<Radio />}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
              <RadioBox
                value='false'
                label='상담 접수 불가'
                caption='일정 외 상담 문의는 접수 불가'
                control={<Radio />}
              />
            </Grid>
          </Grid>
        </RadioGroup>

        {/* 상담 접수 불가 선택 시에만 표시 */}
        {counselRegistration === 'false' && (
          <Grid container direction='column' sx={{ marginTop: '16px', gap: 4 }}>
            <StyledRadioBox focus={true} padding='16px'>
              <RadioGroup
                name='operation-type-group'
                value={operationType}
                onChange={e => setOperationType(e.target.value)}
                sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}
              >
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 4, width: '100%' }}>
                  <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                    <FormControlLabel
                      sx={{ gap: '10px', whiteSpace: 'nowrap', margin: 0 }}
                      value='all'
                      control={<Radio />}
                      label={
                        <Typography variant='body1Medium' color='text.primary'>
                          운영 일정 외 상담 전환
                        </Typography>
                      }
                    />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <CustomTextField
                      fullWidth
                      required
                      placeholder='상담을 전환할 url을 입력하세요. (필수값)'
                      value={redirectUrl}
                      onChange={e => setRedirectUrl(e.target.value)}
                      disabled={operationType === 'schedule'}
                    />
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 4, width: '100%' }}>
                  <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                    <FormControlLabel
                      sx={{ gap: '10px', whiteSpace: 'nowrap', margin: 0, marginBottom: '3px' }}
                      value='schedule'
                      control={<Radio />}
                      label={
                        <Typography variant='body1Medium' color='text.primary'>
                          운영 일정 외 상담 전환 안 함
                        </Typography>
                      }
                    />
                  </Box>
                  <Box sx={{ flex: 1 }}></Box>
                </Box>
              </RadioGroup>
            </StyledRadioBox>
            <Grid size={{ xs: 12 }}>
              <StyledRadioBox focus={true}>
                <Box sx={{ display: 'flex', flexDirection: 'row', gap: 6, width: '100%' }}>
                  <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                    <DoubleSelect
                      options={timeOptions}
                      startValue={lunchTime.startTime}
                      endValue={lunchTime.endTime}
                      onStartChange={time => handleLunchTimeChange('start', time)}
                      onEndChange={time => handleLunchTimeChange('end', time)}
                      anchorEl={lunchTime.anchorEl}
                      open={Boolean(lunchTime.anchorEl)}
                      onClose={() => handleLunchMenuToggle(null)}
                      startLabel='시작 시간'
                      endLabel='종료 시간'
                      label='점심 시간'
                      id='lunch-time'
                      onClick={handleLunchMenuToggle}
                      displayValue={`${lunchTime.startTime} ~ ${lunchTime.endTime}`}
                      disabled={lunchBlockEnabled === false}
                    />
                  </Box>
                  <Box sx={{ flex: 1, display: 'flex', alignItems: 'flex-end' }}>
                    <FormGroup>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={lunchBlockEnabled}
                            onChange={event => setLunchBlockEnabled(event.target.checked)}
                          />
                        }
                        label='설정한 시간에는 상담 접수 불가'
                        sx={{ whiteSpace: 'nowrap', marginRight: 0, marginBottom: 0.5 }}
                      />
                    </FormGroup>
                  </Box>
                </Box>
              </StyledRadioBox>
            </Grid>
          </Grid>
        )}
      </Grid>
    </BaseTitleCard>
  )
}

export default ConsultingScheduleForm
