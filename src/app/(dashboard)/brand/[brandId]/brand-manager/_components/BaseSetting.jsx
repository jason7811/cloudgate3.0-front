'use client'

/* MUI Imports */
import Grid from '@mui/material/Grid2'

/* PageContents Imports */
import {
  GeneralSettingForm,
  ConsultingScheduleForm,
  WaitingGuideForm,
  WorkScheduleForm,
  VertificationSettingForm,
  DeleteBrandForm
} from '@/app/(dashboard)/brand/[brandId]/brand-manager/_components/base-setting-tab'

function BaseSetting() {
  return (
    <Grid container direction='column' spacing={6}>
      <GeneralSettingForm />
      <ConsultingScheduleForm />
      <WaitingGuideForm />
      <WorkScheduleForm />
      <VertificationSettingForm />
      <DeleteBrandForm />
    </Grid>
  )
}

export default BaseSetting
