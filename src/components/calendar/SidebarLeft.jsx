// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import Divider from '@mui/material/Divider'
import Checkbox from '@mui/material/Checkbox'
import Typography from '@mui/material/Typography'
import FormControlLabel from '@mui/material/FormControlLabel'

// Third-party imports
import classnames from 'classnames'

// Styled Component Imports
import AppReactDatepicker from '@components/calendar/AppReactDatepicker'

// Slice Imports
import {
  filterAllCalendarLabels,
  filterCalendarLabel,
  selectedEvent,
  selectedDate,
  setCurrentMonth
} from '@store/calendar'

const SidebarLeft = props => {
  // Props
  const {
    mdAbove,
    leftSidebarOpen,
    calendarStore,
    calendarsColor,
    dispatch,
    handleLeftSidebarToggle,
    handleAddEventSidebarToggle
  } = props

  // Vars
  const filterOptions = [
    { key: '근무일', color: 'info' },
    { key: '휴무일', color: 'success' }
  ]

  const renderFilters = filterOptions.map(({ key, color }) => {
    return (
      <FormControlLabel
        className='mbe-1'
        key={key}
        label={key}
        control={
          <Checkbox
            color={color}
            checked={calendarStore.selectedCalendars.indexOf(key) > -1}
            onChange={() => dispatch(filterCalendarLabel(key))}
          />
        }
      />
    )
  })

  const handleSidebarToggleSidebar = () => {
    // 날짜가 선택되지 않았으면 오늘 날짜로 설정
    const clickedDate = calendarStore.selectedDate ? new Date(calendarStore.selectedDate) : new Date()
    clickedDate.setHours(0, 0, 0, 0)

    // selectedDate가 없으면 오늘 날짜로 설정
    if (!calendarStore.selectedDate) {
      dispatch(selectedDate(clickedDate))
    }

    const eventOnDate = calendarStore.filteredEvents.find(event => {
      const eventDate = new Date(event.start)
      eventDate.setHours(0, 0, 0, 0)
      return eventDate.getTime() === clickedDate.getTime()
    })

    if (eventOnDate) {
      dispatch(selectedEvent(eventOnDate))
    } else {
      // 일정이 없으면 새 일정 추가
      dispatch(
        selectedEvent({
          title: '',
          start: clickedDate,
          end: clickedDate,
          allDay: true,
          extendedProps: { calendar: '근무일' }
        })
      )
    }
    handleAddEventSidebarToggle()
  }

  const handleDateClick = date => {
    if (!date) return
    const clickedDate = new Date(date)
    clickedDate.setHours(0, 0, 0, 0)
    dispatch(selectedDate(clickedDate))
  }

  return (
    <Drawer
      open={leftSidebarOpen}
      onClose={handleLeftSidebarToggle}
      variant={mdAbove ? 'permanent' : 'temporary'}
      ModalProps={{
        disablePortal: true,
        disableAutoFocus: true,
        disableScrollLock: true,
        keepMounted: true // Better open performance on mobile.
      }}
      className={classnames('block', { static: mdAbove, absolute: !mdAbove })}
      style={{ width: '300px', maxWidth: '300px' }}
      PaperProps={{
        className: classnames('items-start shadow-none rounded rounded-se-none rounded-ee-none', {
          static: mdAbove,
          absolute: !mdAbove
        }),
        sx: {
          width: '300px !important',
          maxWidth: '300px !important',
          minWidth: '300px !important',
          borderRight: 'none'
        }
      }}
      sx={{
        width: '300px !important',
        maxWidth: '300px !important',
        minWidth: '300px !important',
        zIndex: 3,
        '& .MuiDrawer-paper': {
          width: '300px !important',
          maxWidth: '300px !important',
          minWidth: '300px !important',
          zIndex: mdAbove ? 2 : 'drawer',
          borderRight: 'none'
        }
      }}
    >
      <div className='is-full p-6'>
        <Button
          fullWidth
          variant='contained'
          onClick={handleSidebarToggleSidebar}
          startIcon={<i className='tabler-plus' />}
        >
          근무 일정 등록
        </Button>
      </div>
      <Divider className='is-full' />
      <AppReactDatepicker
        inline
        calendarStore={calendarStore}
        calendarsColor={calendarsColor}
        onDayClick={handleDateClick}
        month={calendarStore.currentMonth ? new Date(calendarStore.currentMonth) : undefined}
        onMonthChange={date => {
          if (date) {
            const newMonth = new Date(date.getFullYear(), date.getMonth(), 1)
            dispatch(setCurrentMonth(newMonth))
          }
        }}
        boxProps={{
          className: 'flex justify-center is-full',
          sx: { '& .react-datepicker': { boxShadow: 'none !important', border: 'none !important' } }
        }}
      />
      <Divider className='is-full' />

      <div className='flex flex-col p-6 is-full'>
        <Typography variant='h5' className='mbe-4'>
          일정 필터
        </Typography>
        <FormControlLabel
          className='mbe-1'
          label='전체'
          control={
            <Checkbox
              color='primary'
              checked={calendarStore.selectedCalendars.includes('전체')}
              onChange={() => dispatch(filterCalendarLabel('전체'))}
            />
          }
        />
        {renderFilters}
      </div>
    </Drawer>
  )
}

export default SidebarLeft
