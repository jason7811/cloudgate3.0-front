'use client'
import { useState, useMemo } from 'react'

import Grid from '@mui/material/Grid2'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import { BrandCard, BrandCardContent } from '@/@brand/components'
import { Button, Radio, FormGroup, FormControlLabel, Switch, IconButton, FormControl } from '@mui/material'
import { CheckboxTwc } from '@/components/Checkbox'
import DoubleSelect from '@/components/CustomSelect/DoubleSelect'
import RadioBox from '@/components/RadioBox/RadioBox'
import RadioGroup from '@mui/material/RadioGroup'
import StyledRadioBox from '@/components/RadioBox/styled/styledRadioBox'
import CustomTextField from '@/@core/components/mui/TextField'

const scheduleItem = {
  id: 'week',
  label: '사용 설정',
  data: [
    { id: 'mon', name: '월' },
    { id: 'tue', name: '화' },
    { id: 'wed', name: '수' },
    { id: 'thu', name: '목' },
    { id: 'fri', name: '금' },
    { id: 'sat', name: '토' },
    { id: 'sun', name: '일' }
  ]
}

// 운영 시간 옵션 생성 (00:00 ~ 23:55, 5분 단위)
const generateTimeOptions = () => {
  const times = []
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 5) {
      const timeString = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
      times.push({ value: timeString, label: timeString })
    }
  }
  return times
}

const timeOptions = generateTimeOptions()

const ScheduleForm = () => {
  // 디폴트 값: 월~토 체크, 09:00~18:00, 24시간 운영 off, 상담 접수 on
  const [schedules, setSchedules] = useState([
    {
      id: 1,
      days: 'mon,tue,wed,thu,fri,sat',
      startTime: '09:00',
      endTime: '18:00',
      is24Hours: false,
      anchorEl: null
    }
  ])

  const [counselRegistration, setCounselRegistration] = useState('used')
  const [operationType, setOperationType] = useState('all') // 'all': 운영 일정 외 상담 전환, 'schedule': 운영 일정 외 상담 전환 안 함
  const [lunchStartTime, setLunchStartTime] = useState('12:00')
  const [lunchEndTime, setLunchEndTime] = useState('13:00')
  const [lunchAnchorEl, setLunchAnchorEl] = useState(null)
  const lunchOpen = Boolean(lunchAnchorEl)
  const [redirectUrl, setRedirectUrl] = useState('')
  const [lunchBlockEnabled, setLunchBlockEnabled] = useState(false)

  // 이미 사용된 요일들을 계산
  const usedDays = useMemo(() => {
    const allUsedDays = new Set()
    schedules.forEach(schedule => {
      if (schedule.days) {
        schedule.days.split(',').forEach(day => {
          if (day) allUsedDays.add(day)
        })
      }
    })
    return Array.from(allUsedDays)
  }, [schedules])

  // 더 이상 추가할 수 있는 요일이 있는지 확인
  const canAddSchedule = useMemo(() => {
    return usedDays.length < scheduleItem.data.length
  }, [usedDays])

  // 스케줄 업데이트 (범용 핸들러)
  const updateSchedule = (scheduleId, updates) => {
    setSchedules(schedules.map(s => (s.id === scheduleId ? { ...s, ...updates } : s)))
  }

  // 스케줄 추가
  const handleAddSchedule = () => {
    const newId = Math.max(...schedules.map(s => s.id), 0) + 1
    setSchedules([
      ...schedules,
      {
        id: newId,
        days: '',
        startTime: '09:00',
        endTime: '18:00',
        is24Hours: false,
        anchorEl: null
      }
    ])
  }

  // 스케줄 삭제
  const handleDeleteSchedule = scheduleId => {
    setSchedules(schedules.filter(s => s.id !== scheduleId))
  }

  // 요일 변경
  const handleScheduleDaysChange = (scheduleId, data) => {
    updateSchedule(scheduleId, { days: data[scheduleItem.id] || '' })
  }

  // 시작 시간 변경
  const handleStartTimeChange = (scheduleId, time) => {
    updateSchedule(scheduleId, { startTime: time })
  }

  // 종료 시간 변경
  const handleEndTimeChange = (scheduleId, time) => {
    updateSchedule(scheduleId, { endTime: time, anchorEl: null })
  }

  // 24시간 운영 토글
  const handle24HoursToggle = (scheduleId, checked) => {
    updateSchedule(scheduleId, {
      is24Hours: checked,
      startTime: checked ? '00:00' : schedules.find(s => s.id === scheduleId)?.startTime || '09:00',
      endTime: checked ? '24:00' : schedules.find(s => s.id === scheduleId)?.endTime || '18:00'
    })
  }

  // 메뉴 열기/닫기
  const handleTimeMenuToggle = (scheduleId, event) => {
    updateSchedule(scheduleId, { anchorEl: event ? event.currentTarget : null })
  }

  // 점심 시간 변경
  const handleLunchTimeChange = (type, time) => {
    if (type === 'start') {
      setLunchStartTime(time)
    } else {
      setLunchEndTime(time)
      setLunchAnchorEl(null)
    }
  }

  // 점심 시간 메뉴 열기/닫기
  const handleLunchMenuToggle = event => {
    setLunchAnchorEl(event ? event.currentTarget : null)
  }

  return (
    <Grid container direction='column'>
      <BrandCard>
        <BrandCardContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div>
              <Typography variant='h6'>상담 운영 일정</Typography>
              <Typography variant='body2'>
                채팅 상담 운영 일정을 설정합니다. (웹챗/챗봇, 카카오톡 상담톡, 네이버톡톡, 이메일)
              </Typography>
            </div>
            <Grid container spacing={4} sx={{ mx: 'auto', width: '100%' }}>
              <Grid size={{ xs: 12 }}>
                <Button
                  variant='tonal'
                  color='primary'
                  size='small'
                  sx={{ px: '14px', py: '6px' }}
                  onClick={handleAddSchedule}
                  disabled={!canAddSchedule}
                >
                  운영 일정 추가
                </Button>
              </Grid>

              {schedules.map((schedule, index) => {
                // 현재 스케줄을 제외한 다른 스케줄들에서 사용된 요일들
                const otherSchedulesUsedDays = schedules
                  .filter(s => s.id !== schedule.id)
                  .flatMap(s => (s.days ? s.days.split(',').filter(d => d) : []))

                const open = Boolean(schedule.anchorEl)
                const displayTime = schedule.is24Hours ? '00:00 ~ 24:00' : `${schedule.startTime} ~ ${schedule.endTime}`
                const isFirstSchedule = index === 0

                // 체크박스용 listData (첫 번째가 아니면 label 제거)
                const checkboxListData = isFirstSchedule ? scheduleItem : { ...scheduleItem, label: '' }

                return (
                  <Box key={schedule.id} sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <Grid container spacing={4} sx={{ width: '100%' }}>
                      <Grid size={{ xs: 12, md: 6 }}>
                        <CheckboxTwc
                          listData={checkboxListData}
                          value={schedule.days}
                          isRow={true}
                          callbackData={data => handleScheduleDaysChange(schedule.id, data)}
                          disabledList={otherSchedulesUsedDays}
                        />
                      </Grid>
                      <Grid
                        size={{ xs: 12, md: 6 }}
                        sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 4 }}
                      >
                        <DoubleSelect
                          options={timeOptions}
                          startValue={schedule.startTime}
                          endValue={schedule.endTime}
                          onStartChange={time => handleStartTimeChange(schedule.id, time)}
                          onEndChange={time => handleEndTimeChange(schedule.id, time)}
                          anchorEl={schedule.anchorEl}
                          open={open}
                          onClose={() => handleTimeMenuToggle(schedule.id, null)}
                          startLabel='시작 시간'
                          endLabel='종료 시간'
                          label={isFirstSchedule ? '운영 시간' : ''}
                          id={`running-time-${schedule.id}`}
                          onClick={event => handleTimeMenuToggle(schedule.id, event)}
                          displayValue={displayTime}
                          disabled={schedule.is24Hours}
                        />
                        <FormGroup sx={{ alignSelf: 'flex-end' }}>
                          <FormControlLabel
                            control={
                              <Switch
                                checked={schedule.is24Hours}
                                onChange={event => handle24HoursToggle(schedule.id, event.target.checked)}
                              />
                            }
                            label='24시간 운영'
                            sx={{ whiteSpace: 'nowrap', marginRight: 0, marginBottom: 0.5 }}
                          />
                        </FormGroup>
                        <IconButton
                          onClick={() => handleDeleteSchedule(schedule.id)}
                          disabled={schedules.length === 1}
                          sx={{ alignSelf: 'flex-end' }}
                        >
                          <i className='tabler-trash' style={{ marginBottom: '2px' }} />
                        </IconButton>
                      </Grid>
                    </Grid>
                  </Box>
                )
              })}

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
                        value='used'
                        label='상담 접수'
                        caption='일정 외 접수된 고객 문의 채팅 상담데스크 인입.'
                        control={<Radio />}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                      <RadioBox
                        value='unused'
                        label='상담 접수 불가'
                        caption='일정 외 상담 문의는 접수 불가'
                        control={<Radio />}
                      />
                    </Grid>
                  </Grid>
                </RadioGroup>
                {counselRegistration === 'unused' && (
                  <Grid container direction='column' sx={{ marginTop: '16px', gap: 4 }}>
                    <StyledRadioBox focus={true} padding='16px'>
                      <RadioGroup
                        name='operation-type-group'
                        value={operationType}
                        onChange={e => setOperationType(e.target.value)}
                        sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}
                      >
                        <Box
                          sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 4, width: '100%' }}
                        >
                          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                            <FormControlLabel
                              sx={{ gap: '10px', whiteSpace: 'nowrap', margin: 0 }}
                              value='all'
                              control={<Radio />}
                              label={
                                <Typography variant='body1' fontWeight={500} color='text.primary'>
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
                        <Box
                          sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 4, width: '100%' }}
                        >
                          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                            <FormControlLabel
                              sx={{ gap: '10px', whiteSpace: 'nowrap', margin: 0, marginBottom: '3px' }}
                              value='schedule'
                              control={<Radio />}
                              label={
                                <Typography variant='body1' fontWeight={500} color='text.primary'>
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
                              startValue={lunchStartTime}
                              endValue={lunchEndTime}
                              onStartChange={time => handleLunchTimeChange('start', time)}
                              onEndChange={time => handleLunchTimeChange('end', time)}
                              anchorEl={lunchAnchorEl}
                              open={lunchOpen}
                              onClose={() => handleLunchMenuToggle(null)}
                              startLabel='시작 시간'
                              endLabel='종료 시간'
                              label='점심 시간'
                              id='lunch-time'
                              onClick={handleLunchMenuToggle}
                              displayValue={`${lunchStartTime} ~ ${lunchEndTime}`}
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
            </Grid>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
            <Button variant='contained' color='primary'>
              저장
            </Button>
          </Box>
        </BrandCardContent>
      </BrandCard>
    </Grid>
  )
}

export default ScheduleForm
