'use client'

import Grid from '@mui/material/Grid2'
import { GeneralSettingForm } from './features/baseSetting/general-setting'
import { ConsultingScheduleForm } from './features/baseSetting/consulting-schedule'

function BrandManager() {
  return (
    <Grid container direction='column' spacing={6}>
      <GeneralSettingForm />
      <ConsultingScheduleForm />
    </Grid>
  )
}

export default BrandManager
