'use client'

/* React Imports */
import { useState, useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'next/navigation'

/* MUI Imports */
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'

/* Custom Components Imports */
import { BaseCard, BaseCardContent } from '@brand/components'
import CalendarWrapper from '@/components/utils/Calendar/CalendarWrapper'
import AddEventDialog from './work-schedule-form/AddEventDialog'
import EventList from './work-schedule-form/EventList'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'

/* Slice Imports */
import { setEventsFromApi, addEvent, updateEvent, deleteEvent, filterEvents } from '@/store/calendar'

/* brand API Imports */
import api from '@/api/brandApi'

const WorkScheduleForm = ({ workSchedule }) => {
  const dispatch = useDispatch()
  const calendarStore = useSelector(state => state.calendarReducer)

  const [isCreate, setIsCreate] = useState('create')
  const [addEventSidebarOpen, setAddEventSidebarOpen] = useState(false) // 이벤트 등록/수정 다이어로그
  const [successDialogOpen, setSuccessDialogOpen] = useState(false) // 등록 성공
  const [failRegisterDialogOpen, setFailRegisterDialogOpen] = useState(false) // 등록 실패
  const [deleteSuccessOpen, setDeleteSuccessOpen] = useState(false)

  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')

  const [failRegisterDialogMsg, setFailRegisterDialogMsg] = useState(
    '휴무/근무일이 등록되지 않았습니다.\n다시 확인하고 등록해주세요.'
  )

  const convertApiToCalendarEvent = useCallback(
    item => ({
      id: String(item.id),
      content: item.description,
      date: new Date(item.day),
      workType: item.isWorkingStatus ? '근무' : '휴무',
      starttime: item.startTime,
      endtime: item.endTime
    }),
    []
  )

  useEffect(() => {
    if (failRegisterDialogOpen) {
      console.log('failRegisterDialogMsg updated ->', failRegisterDialogMsg)
    }
  }, [failRegisterDialogMsg, failRegisterDialogOpen])

  useEffect(() => {
    if (!workSchedule || !Array.isArray(workSchedule)) return

    const converted = workSchedule.map(convertApiToCalendarEvent)

    dispatch(setEventsFromApi(converted))
  }, [workSchedule, dispatch])

  const calendarControlHandeler = event => {
    console.log('calendarControlHandeler. event', event)
    setAddEventSidebarOpen(!addEventSidebarOpen)
  }

  const buildFullCalendarEvent = (id, payload, selectedDate) => {
    const calendarType = payload.event.extendedProps.calendar === '근무일' ? '근무일' : '휴무일'

    const date = new Date(selectedDate)
    date.setHours(0, 0, 0, 0)

    return {
      id: String(id),
      title: calendarType,
      start: date,
      end: date,
      allDay: true,
      extendedProps: {
        calendar: calendarType,
        content: payload.event.extendedProps.content,
        startTime: payload.event.extendedProps.startTime || null,
        endTime: payload.event.extendedProps.endTime || null
      }
    }
  }

  const toHHmmss = time => {
    if (!time) return null
    // 이미 HH:mm:ss 인 경우 그대로 반환
    if (/^\d{2}:\d{2}:\d{2}$/.test(time)) return time
    // HH:mm → HH:mm:00
    if (/^\d{2}:\d{2}$/.test(time)) return `${time}:00`
    return time
  }

  const formatDateLocal = date => {
    if (!(date instanceof Date)) return ''
    const yyyy = date.getFullYear()
    const mm = String(date.getMonth() + 1).padStart(2, '0')
    const dd = String(date.getDate()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  }

  const addCalendarEvent = async (action, payload) => {
    // 취소 버튼인 경우
    if (action === 'cancel') {
      setIsCreate('create')
      setAddEventSidebarOpen(!addEventSidebarOpen)
      return
    }

    const selectedDate = calendarStore.selectedDate
    if (!selectedDate) return

    // yyyy-MM-dd (로컬 기준) 날짜 문자열 생성
    const day = formatDateLocal(new Date(selectedDate))

    // API payload 구성
    const apiPayload = {
      brandId,
      scheduleId: calendarStore.selectedEvent?.id || null,
      sendData: {
        day,
        description: payload?.event?.extendedProps?.content || '',
        isWorkingStatus: payload?.event?.extendedProps?.calendar === '근무일',
        startTime: toHHmmss(payload?.event?.extendedProps?.startTime) || null,
        endTime: toHHmmss(payload?.event?.extendedProps?.endTime) || null
      }
    }

    try {
      if (action === 'create') {
        setIsCreate('create')

        const res = await api.brandManagement().addWorkdayManagement(apiPayload)

        if (res.status === 200) {
          const newEvent = buildFullCalendarEvent(
            res.data.id, // ← 서버에서 내려준 scheduleId
            payload,
            selectedDate
          )
          dispatch(addEvent(newEvent)) // reducer 갱신
          setSuccessDialogOpen(true)
        } else {
          setFailRegisterDialogOpen(true)
        }
        setAddEventSidebarOpen(false)
      }

      if (action === 'update') {
        setIsCreate('update')
        const res = await api.brandManagement().updateWorkdayManagement(apiPayload)

        if (res.status === 200) {
          const updatedEvent = buildFullCalendarEvent(calendarStore.selectedEvent.id, payload, selectedDate)
          dispatch(updateEvent(updatedEvent)) // reducer 갱신
          setSuccessDialogOpen(true)
        } else {
          setFailRegisterDialogOpen(true)
        }
        setAddEventSidebarOpen(false)
      }
    } catch (error) {
      if (error.code === 'PAST_DATES_CAN_NOT_BE_CREATED') {
      }
      setFailRegisterDialogMsg(error.message)
      setFailRegisterDialogOpen(true)
      console.log('[addCalendarEvent] 일정 저장 실패. failRegisterDialogMsg ->', failRegisterDialogMsg)
    }
  }

  const handleDeleteEvents = async selectedIds => {
    // console.log('삭제할 이벤트 selectedIds ->', selectedIds)
    if (!selectedIds || selectedIds.length === 0) return

    try {
      const idsString = selectedIds.join(',')
      const Data = {
        sendData: {
          brandId,
          scheduleIds: idsString
        }
      }
      api
        .brandManagement()
        .deleteWorkdayManagement(Data)
        .then(res => {
          try {
            // console.log('res.data ->', res.data)
            selectedIds.forEach(id => {
              dispatch(deleteEvent(id))
            })

            dispatch(filterEvents())
            setDeleteSuccessOpen(true)
            // TODO:  scheduleIds: idsString reducer 갱신
            // if (res.data === 'OK') setDeleteSuccessOpen(true)
          } catch (e) {
            setFailRegisterDialogOpen(true)
            console.log(e)
          }
        })
        .catch(err => {
          console.log('CounselNotice 항목 삭제 error ->', err)
        })
      // setDeleteSuccessOpen(true)
    } catch (error) {
      console.log('[handleDeleteEvents] 삭제 실패', error)
      setFailRegisterDialogOpen(true)
    }
  }

  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false)
  }

  const handleFailDialogClose = () => {
    setFailRegisterDialogOpen(false)
  }

  const handleDeleteSuccessClose = () => {
    setDeleteSuccessOpen(false)
  }

  return (
    <BaseCard sx={{ height: '700px', display: 'flex', flexDirection: 'column' }}>
      <BaseCardContent sx={{ paddingBottom: 4, borderBottom: '1px solid var(--border-color)' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography variant='h6'>휴무/근무일 관리</Typography>
          <Typography variant='body2'>
            휴무일은 초록색, 특별 근무일은 파란색으로 표시되며, 지난 일정은 삭제하거나 수정할 수 없습니다.
          </Typography>
        </Box>
      </BaseCardContent>
      <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'row' }}>
        <Box
          sx={{
            width: '300px',
            flexShrink: 0,
            borderRight: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          <CalendarWrapper handleAddEventSidebarToggle={calendarControlHandeler} alwaysShowSidebar />
        </Box>
        <Box sx={{ flex: '1', display: 'flex', flexDirection: 'column', height: '100%' }}>
          <EventList
            handleAddEventSidebarToggle={() => setAddEventSidebarOpen(!addEventSidebarOpen)}
            onDeleteRequest={handleDeleteEvents}
          />
        </Box>
      </Box>

      <AddEventDialog
        addEventSidebarOpen={addEventSidebarOpen}
        dispatch={dispatch} // reducer 갱신을 위한 dispatch
        calendarStore={calendarStore}
        handleAddEventSidebarToggle={addCalendarEvent}
      />
      {/* 등록/수정 완료 알림 */}
      <AlertTwc
        title=''
        message={isCreate === 'create' ? '휴무/근무일이 등록되었습니다.' : '휴무/근무일이 수정되었습니다.'}
        isOpen={successDialogOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleSuccessDialogClose}
      />

      {/* TODO: 근무일 등록 실패  다이얼로그 없음 */}
      <AlertTwc
        title=''
        message='휴무/근무일이 등록이 되지 않았습니다.\n다시 확인하고 등록해주세요.'
        isOpen={failRegisterDialogOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleFailDialogClose}
      />

      {/* 근무일 삭제 성공 메시지 */}
      <AlertTwc
        message='휴무/근무일이 삭제되었습니다.'
        isOpen={deleteSuccessOpen}
        callbackAlertEvent={handleDeleteSuccessClose}
      />
    </BaseCard>
  )
}

export default WorkScheduleForm
