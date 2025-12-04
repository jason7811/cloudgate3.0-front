'use client'

import Grid from '@mui/material/Grid2'
import { GeneralSettingForm } from './features/base-setting-tab/general-setting'
import { ConsultingScheduleForm } from './features/base-setting-tab/consulting-schedule'
import WaitingGuideForm from './features/base-setting-tab/waiting-guide/WaitingGuideForm'

function BrandManager() {
  return (
    <Grid container direction='column' spacing={6}>
      <GeneralSettingForm />
      <ConsultingScheduleForm />
      <WaitingGuideForm />
    </Grid>
  )
}

export default BrandManager
