'use client'

import Grid from '@mui/material/Grid2'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import { BrandCard, BrandCardContent } from '@/@brand/components'
import { Button, Radio, FormGroup, FormControlLabel, Switch, IconButton } from '@mui/material'
import { CheckboxTwc } from '@/components/Checkbox'
import DoubleSelect from '@/components/CustomSelect/DoubleSelect'
import RadioBox from '@/components/RadioBox/RadioBox'
import RadioGroup from '@mui/material/RadioGroup'
import StyledRadioBox from '@/components/RadioBox/styled/styledRadioBox'
import CustomTextField from '@/@core/components/mui/TextField'
import { useConsultingSchedule } from '@/features/brand/brand-manager/hooks'

const ConsultingScheduleForm = () => {
  const {
    schedules,
    counselRegistration,
    setCounselRegistration,
    operationType,
    setOperationType,
    lunchStartTime,
    lunchEndTime,
    lunchAnchorEl,
    lunchOpen,
    redirectUrl,
    setRedirectUrl,
    lunchBlockEnabled,
    setLunchBlockEnabled,
    usedDays,
    canAddSchedule,
    timeOptions,
    SCHEDULE_ITEM,
    handleAddSchedule,
    handleDeleteSchedule,
    handleScheduleDaysChange,
    handleStartTimeChange,
    handleEndTimeChange,
    handle24HoursToggle,
    handleTimeMenuToggle,
    handleLunchTimeChange,
    handleLunchMenuToggle
  } = useConsultingSchedule()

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
                const checkboxListData = isFirstSchedule ? SCHEDULE_ITEM : { ...SCHEDULE_ITEM, label: '' }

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

export default ConsultingScheduleForm

