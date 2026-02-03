'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import { useMediaQuery } from '@mui/material'
import Box from '@mui/material/Box'

// Third-party Imports
import { useDispatch, useSelector } from 'react-redux'

// Component Imports
import SidebarLeft from './SidebarLeft'

// CalendarColors Object
const calendarsColor = {
  근무일: 'primary',
  휴무일: 'error'
}

const AppCalendar = ({
  handleAddEventSidebarToggle: externalHandleAddEventSidebarToggle,
  alwaysShowSidebar = false
}) => {
  // States
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false)
  const [addEventSidebarOpen, setAddEventSidebarOpen] = useState(false)

  // Hooks
  const dispatch = useDispatch()
  const calendarStore = useSelector(state => state.calendarReducer)
  const mdAboveMedia = useMediaQuery(theme => theme.breakpoints.up('md'))
  // alwaysShowSidebar: 가로폭 줄어들어도 사이드바 항상 표시 (잘리든 말든 표시)
  const mdAbove = alwaysShowSidebar ? true : mdAboveMedia

  // Handlers
  const handleLeftSidebarToggle = () => setLeftSidebarOpen(!leftSidebarOpen)

  const handleAddEventSidebarToggle = () => {
    setAddEventSidebarOpen(!addEventSidebarOpen)

    if (externalHandleAddEventSidebarToggle) {
      externalHandleAddEventSidebarToggle()
    }
  }

  return (
    <Box
      sx={{
        width: '300px !important',
        maxWidth: '300px !important',
        minWidth: '300px !important',
        height: '100%',
        overflow: 'visible'
      }}
    >
      <SidebarLeft
        mdAbove={mdAbove}
        dispatch={dispatch}
        calendarStore={calendarStore}
        calendarsColor={calendarsColor}
        leftSidebarOpen={leftSidebarOpen}
        handleLeftSidebarToggle={handleLeftSidebarToggle}
        handleAddEventSidebarToggle={handleAddEventSidebarToggle}
      />
    </Box>
  )
}

export default AppCalendar
