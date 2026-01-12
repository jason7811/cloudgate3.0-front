'use client'

/* MUI Imports */
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import { FormGroup, FormControlLabel, Switch, IconButton } from '@mui/material'

/* Custom Components Imports */
import { CheckboxTwc } from '@/components/forms/Checkbox'
import DoubleSelect from '@/components/forms/CustomSelect/DoubleSelect'
import { SCHEDULE_ITEM } from '@/app/(dashboard)/brand/[brandId]/brand-manager/_components/shared'
import { generateTimeOptions } from '@/utils/formatters'

const timeOptions = generateTimeOptions({ interval: 5 })

const ScheduleItemForm = ({
  schedule,
  index = 0,
  otherSchedulesUsedDays = [],
  onDaysChange,
  onTimeChange,
  on24HoursToggle,
  onTimeMenuToggle,
  onDelete,
  canDelete = false,
  checkboxLabel = '사용 설정'
}) => {
  // schedule이 없으면 에러 방지
  if (!schedule) {
    return null
  }

  const open = Boolean(schedule.anchorEl)
  const displayTime = schedule.is24Hours ? '00:00 ~ 24:00' : `${schedule.startTime} ~ ${schedule.endTime}`
  const isFirstSchedule = index === 0

  // 체크박스용 listData (첫 번째가 아니면 label 제거)
  const checkboxListData = isFirstSchedule
    ? { ...SCHEDULE_ITEM, label: checkboxLabel }
    : { ...SCHEDULE_ITEM, label: '' }

  return (
    <Grid size={{ xs: 12 }}>
      <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Grid container spacing={4} sx={{ width: '100%' }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <CheckboxTwc
              listData={checkboxListData}
              value={schedule.days}
              isRow={true}
              callbackData={data => onDaysChange(schedule.id, data)}
              disabledList={otherSchedulesUsedDays}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <DoubleSelect
              options={timeOptions}
              startValue={schedule.startTime}
              endValue={schedule.endTime}
              onStartChange={time => onTimeChange(schedule.id, 'start', time)}
              onEndChange={time => onTimeChange(schedule.id, 'end', time)}
              anchorEl={schedule.anchorEl}
              open={open}
              onClose={() => onTimeMenuToggle(schedule.id, null)}
              startLabel='시작 시간'
              endLabel='종료 시간'
              label={isFirstSchedule ? '운영 시간' : ''}
              id={`running-time-${schedule.id}`}
              onClick={event => onTimeMenuToggle(schedule.id, event)}
              displayValue={displayTime}
              disabled={schedule.is24Hours}
            />
            <FormGroup sx={{ alignSelf: 'flex-end' }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={schedule.is24Hours}
                    onChange={event => on24HoursToggle(schedule.id, event.target.checked)}
                  />
                }
                label='24시간 운영'
                sx={{ whiteSpace: 'nowrap', marginRight: 0, marginBottom: 0.5 }}
              />
            </FormGroup>
            <IconButton onClick={() => onDelete(schedule.id)} disabled={!canDelete} sx={{ alignSelf: 'flex-end' }}>
              <i className='tabler-trash' style={{ marginBottom: '2px' }} />
            </IconButton>
          </Grid>
        </Grid>
      </Box>
    </Grid>
  )
}

export default ScheduleItemForm
