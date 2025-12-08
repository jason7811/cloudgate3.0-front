// React Imports
import { useState, useEffect, forwardRef, useCallback, useMemo } from 'react'

// MUI Imports
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Fade from '@mui/material/Fade'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import Grid from '@mui/material/Grid2'

// Third-party Imports
import { useForm, Controller } from 'react-hook-form'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import CustomDialogTitle from '@components/BaseDialog/CustomDialogTitle'
import AppReactDatepicker from '@components/calendar/AppReactDatepicker'
import DoubleSelect from '@components/CustomSelect/DoubleSelect'

// Slice Imports
import { addEvent, deleteEvent, updateEvent, selectedEvent, filterEvents } from '@store/calendar'

// Vars
const capitalize = string => string && string[0].toUpperCase() + string.slice(1)

// 시간 옵션 생성 (00:00 ~ 23:30, 30분 단위)
const generateTimeOptions = () => {
  const options = []
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      const timeString = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
      options.push({ value: timeString, label: timeString })
    }
  }
  return options
}

const timeOptions = generateTimeOptions()

// Vars
const defaultState = {
  date: new Date(),
  calendar: '근무일',
  startTime: '09:00',
  endTime: '18:00',
  content: ''
}

//* 일정 추가 시에 뜨는 오른쪽 사이드 팝업

const AddEventSidebar = props => {
  // Props
  const { calendarStore, dispatch, addEventSidebarOpen, handleAddEventSidebarToggle } = props

  // States
  const [values, setValues] = useState(defaultState)
  const [initialValues, setInitialValues] = useState(null)
  const [timeMenuAnchor, setTimeMenuAnchor] = useState(null)
  const [timeMenuOpen, setTimeMenuOpen] = useState(false)

  // Refs
  const PickersComponent = forwardRef(({ ...props }, ref) => {
    return (
      <CustomTextField
        inputRef={ref}
        fullWidth
        {...props}
        label={props.label || ''}
        className='is-full'
        error={props.error}
        disabled={true}
        InputProps={{
          readOnly: true
        }}
      />
    )
  })

  const {
    control,
    setValue,
    clearErrors,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({ defaultValues: { content: '' } })

  const formContent = watch('content')

  const resetToStoredValues = useCallback(() => {
    if (calendarStore.selectedEvent !== null) {
      const event = calendarStore.selectedEvent

      const initialData = {
        date: event.start !== null ? event.start : new Date(),
        calendar: event.extendedProps?.calendar || '근무일',
        startTime: event.extendedProps?.startTime || '09:00',
        endTime: event.extendedProps?.endTime || '18:00',
        content: event.extendedProps?.content || ''
      }

      setValue('content', initialData.content)
      setValues(initialData)
      setInitialValues(initialData)
    } else {
      // 날짜가 선택되지 않았으면 오늘 날짜로 설정
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const initialData = {
        date: calendarStore.selectedDate || today,
        calendar: '근무일',
        startTime: '09:00',
        endTime: '18:00',
        content: ''
      }
      setValue('content', '')
      setValues(initialData)
      setInitialValues(initialData)
    }
  }, [setValue, calendarStore.selectedEvent, calendarStore.selectedDate])

  const handleSidebarClose = () => {
    clearErrors()
    dispatch(selectedEvent(null))
    handleAddEventSidebarToggle()
    setTimeMenuAnchor(null)
    setTimeMenuOpen(false)
  }

  const onSubmit = data => {
    // 날짜가 없으면 오늘 날짜로 설정
    const eventDate = values.date || new Date()
    eventDate.setHours(0, 0, 0, 0)

    const modifiedEvent = {
      url: '',
      title: values.calendar === '근무일' ? '근무일' : '휴무일',
      end: eventDate,
      allDay: true,
      start: eventDate,
      extendedProps: {
        calendar: capitalize(values.calendar),
        content: data.content || undefined
      }
    }

    // 근무일인 경우에만 시간 추가
    if (values.calendar === '근무일') {
      modifiedEvent.extendedProps.startTime = values.startTime
      modifiedEvent.extendedProps.endTime = values.endTime
    }

    if (
      calendarStore.selectedEvent === null ||
      (calendarStore.selectedEvent !== null && !calendarStore.selectedEvent.title.length)
    ) {
      dispatch(addEvent(modifiedEvent))
    } else {
      dispatch(updateEvent({ ...modifiedEvent, id: calendarStore.selectedEvent.id }))
    }

    dispatch(filterEvents())
    handleSidebarClose()
  }

  const handleTimeMenuToggle = event => {
    setTimeMenuAnchor(event.currentTarget)
    setTimeMenuOpen(!timeMenuOpen)
  }

  const handleTimeMenuClose = () => {
    setTimeMenuAnchor(null)
    setTimeMenuOpen(false)
  }

  const handleStartTimeChange = time => {
    setValues({ ...values, startTime: time })
  }

  const handleEndTimeChange = time => {
    setValues({ ...values, endTime: time })
  }

  // 수정 모드인지 확인
  const isEditMode =
    calendarStore.selectedEvent !== null &&
    calendarStore.selectedEvent.title &&
    calendarStore.selectedEvent.title.length > 0

  // 변경사항이 있는지 확인
  const hasChanges = useMemo(() => {
    if (!isEditMode || !initialValues) return true

    const dateChanged = new Date(values.date).getTime() !== new Date(initialValues.date).getTime()
    const calendarChanged = values.calendar !== initialValues.calendar
    const startTimeChanged = values.startTime !== initialValues.startTime
    const endTimeChanged = values.endTime !== initialValues.endTime
    const contentChanged = (formContent || '') !== (initialValues.content || '')

    return dateChanged || calendarChanged || startTimeChanged || endTimeChanged || contentChanged
  }, [isEditMode, initialValues, values, formContent])

  const RenderDialogFooter = () => {
    return (
      <>
        <Button variant='tonal' color='secondary' onClick={handleSidebarClose}>
          취소
        </Button>
        <Button type='submit' variant='contained' disabled={isEditMode && !hasChanges}>
          {isEditMode ? '수정' : '등록'}
        </Button>
      </>
    )
  }

  useEffect(() => {
    if (addEventSidebarOpen) {
      resetToStoredValues()
    }
  }, [addEventSidebarOpen, resetToStoredValues])

  return (
    <Dialog
      maxWidth='sm'
      fullWidth
      open={addEventSidebarOpen}
      onClose={handleSidebarClose}
      TransitionComponent={Fade}
      disableEnforceFocus
    >
      <form onSubmit={handleSubmit(onSubmit)} autoComplete='off'>
        <CustomDialogTitle
          title={isEditMode ? '휴무/근무일 수정' : '휴무/근무일 등록'}
          subtitle='휴무일이나 근무일을 등록해주세요.'
        />
        <DialogContent sx={{ px: 11 }}>
          <Box className='flex flex-col gap-6'>
            <Grid container spacing={6} alignItems='center'>
              <Grid size={6}>
                <AppReactDatepicker
                  id='event-date'
                  selected={values.date}
                  dateFormat='yyyy-MM-dd'
                  customInput={<PickersComponent label='휴무/근무 일자' registername='date' />}
                  disabled={true}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography color='text.primary' variant='InputLabel'>
                  근무 여부
                </Typography>
                <RadioGroup
                  row
                  aria-label='controlled'
                  name='controlled'
                  value={values.calendar}
                  onChange={e => setValues({ ...values, calendar: e.target.value })}
                >
                  <FormControlLabel value='근무일' control={<Radio />} label='근무' />
                  <FormControlLabel value='휴무일' control={<Radio />} label='휴무' />
                </RadioGroup>
              </Grid>
            </Grid>

            <DoubleSelect
              options={timeOptions}
              startValue={values.startTime}
              endValue={values.endTime}
              onStartChange={handleStartTimeChange}
              onEndChange={handleEndTimeChange}
              anchorEl={timeMenuAnchor}
              open={timeMenuOpen}
              onClose={handleTimeMenuClose}
              startLabel='시작 시간'
              endLabel='종료 시간'
              label='근무 시간'
              id='work-time'
              onClick={handleTimeMenuToggle}
              disabled={values.calendar !== '근무일'}
            />

            <Controller
              name='content'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  maxLength={20}
                  labelText='내용'
                  placeholder='내용을 입력하세요.'
                  value={field.value || ''}
                  inputProps={{ maxLength: 20 }}
                />
              )}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
          <RenderDialogFooter />
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default AddEventSidebar
