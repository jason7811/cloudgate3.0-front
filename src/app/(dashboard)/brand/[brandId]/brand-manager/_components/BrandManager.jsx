'use client'

/* MUI Imports */
import Grid from '@mui/material/Grid2'

/* PageContents Imports */
import { GeneralSettingForm } from '@app/(dashboard)/brand/[brandId]/brand-manager/_components/features/base-setting-tab/general-setting'
import { ConsultingScheduleForm } from '@app/(dashboard)/brand/[brandId]/brand-manager/_components/features/base-setting-tab/consulting-schedule'
import WaitingGuideForm from '@app/(dashboard)/brand/[brandId]/brand-manager/_components/features/base-setting-tab/waiting-guide/WaitingGuideForm'
import WorkCalendarForm from '@app/(dashboard)/brand/[brandId]/brand-manager/_components/features/base-setting-tab/work-calendar/WorkCalendarForm'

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
