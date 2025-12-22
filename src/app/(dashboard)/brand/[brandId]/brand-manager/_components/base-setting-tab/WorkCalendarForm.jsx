/* MUI Imports */
import Grid from '@mui/material/Grid2'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'

import CalendarWrapper from '@/components/utils/Calendar/CalendarWrapper'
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

  const handleSave = () => {
    console.log('저장')
  }

  return (
    <BrandCard sx={{ height: '700px', display: 'flex', flexDirection: 'column' }}>
      <BrandCardContent sx={{ paddingBottom: 4, borderBottom: '1px solid var(--border-color)' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography variant='h6'>휴무/근무일 관리</Typography>
          <Typography variant='body2'>
            휴무일은 초록색, 특별 근무일은 파란색으로 표시되며, 지난 일정은 삭제하거나 수정할 수 없습니다.
          </Typography>
        </Box>
      </BrandCardContent>
      <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <Grid container spacing={0} sx={{ flex: 1, minHeight: 0 }}>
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
      </Box>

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
