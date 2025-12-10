/* MUI Imports */
import Grid from '@mui/material/Grid2'
import Typography from '@mui/material/Typography'

import CalendarWrapper from '@/components/Calendar/CalendarWrapper'
import { AddEventDialog } from '@/app/(dashboard)/brand/[brandId]/brand-manager/_components/shared'
import { EventList } from '@features/brand/brand-manager/work-calendar/components'
import { BrandCard, BrandCardContent } from '@brand/components'
import Box from '@mui/material/Box'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

const WorkCalendarForm = () => {
  const [addEventSidebarOpen, setAddEventSidebarOpen] = useState(false)
  const dispatch = useDispatch()
  const calendarStore = useSelector(state => state.calendarReducer)

  return (
    <BrandCard>
      <BrandCardContent sx={{ paddingBottom: 4, borderBottom: '1px solid var(--border-color)' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography variant='h6'>휴무/근무일 관리</Typography>
          <Typography variant='body2'>
            휴무일은 초록색, 특별 근무일은 파란색으로 표시되며, 지난 일정은 삭제하거나 수정할 수 없습니다.
          </Typography>
        </Box>
      </BrandCardContent>
      <Grid container spacing={0} sx={{ height: 'calc(100vh - 300px)', minHeight: '600px' }}>
        <Grid
          size={4}
          sx={{
            width: 'auto',
            borderRight: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <CalendarWrapper handleAddEventSidebarToggle={() => setAddEventSidebarOpen(!addEventSidebarOpen)} />
        </Grid>
        <Grid size={8} sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <EventList handleAddEventSidebarToggle={() => setAddEventSidebarOpen(!addEventSidebarOpen)} />
        </Grid>
      </Grid>
      <AddEventDialog
        dispatch={dispatch}
        calendarStore={calendarStore}
        addEventSidebarOpen={addEventSidebarOpen}
        handleAddEventSidebarToggle={() => setAddEventSidebarOpen(!addEventSidebarOpen)}
      />
    </BrandCard>
  )
}

export default WorkCalendarForm
