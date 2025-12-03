'use client'

import Grid from '@mui/material/Grid2'
import BaseSettingForm from './baseSetting/BaseSettingForm'
import ScheduleForm from './baseSetting/ScheduleForm'

function BaseSetting() {
  return (
    <Grid container direction='column' spacing={6}>
      <BaseSettingForm />
      <ScheduleForm />
    </Grid>
  )
}

export default BaseSetting
