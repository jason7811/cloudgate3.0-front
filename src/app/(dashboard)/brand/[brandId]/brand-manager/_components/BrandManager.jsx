'use client'

/* MUI Imports */
import Grid from '@mui/material/Grid2'

/* PageContents Imports */
import {
  GeneralSettingForm,
  ConsultingScheduleForm,
  WaitingGuideForm,
  WorkCalendarForm
} from '@app/(dashboard)/brand/[brandId]/brand-manager/_components/features/base-setting-tab'

function BrandManager() {
  return (
    <Grid container direction='column' spacing={6}>
      <GeneralSettingForm />
      <ConsultingScheduleForm />
      <WaitingGuideForm />
      <WorkCalendarForm />
    </Grid>
  )
}

export default BrandManager
