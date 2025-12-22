'use client'

// React Imports
import { useMemo } from 'react'

// MUI Imports
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import Checkbox from '@mui/material/Checkbox'
import Divider from '@mui/material/Divider'
import { useTheme } from '@mui/material/styles'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'
import NoContentCard from '@/components/cards/NoContentCard/NoContentCard'

// Hooks Imports
import { useWorkCalendar } from '@features/brand/brand-manager/work-calendar/hooks'

import {
  formatDate,
  getWeekday,
  formatMonthYear,
  formatTime,
  isPastDate
} from '@features/brand/brand-manager/work-calendar/lib/utils'
import {
  DELETE_DIALOG,
  DELETE_SUCCESS_MESSAGE,
  EMPTY_EVENTS_MESSAGE,
  CALENDAR_TYPES
} from '@features/brand/brand-manager/work-calendar/lib'

const EventList = ({ handleAddEventSidebarToggle }) => {
  const theme = useTheme()
  const {
    currentMonth,
    selectedEventIds,
    deleteConfirmOpen,
    deleteSuccessOpen,
    groupedEvents,
    sortedDates,
    handlePrevMonth,
    handleNextMonth,
    handleDeleteSelected,
    handleDeleteConfirm,
    handleDeleteSuccessClose,
    handleEventClick,
    handleDateCheckboxChange,
    handleSave
  } = useWorkCalendar({ handleAddEventSidebarToggle })

  // 이벤트 콘텐츠 렌더링
  const renderEventContent = event => {
    const isWorkDay = event.extendedProps?.calendar === CALENDAR_TYPES.WORK_DAY
    const startTime = event.extendedProps?.startTime
    const endTime = event.extendedProps?.endTime
    const content = event.extendedProps?.content || event.title

    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {/* 시간 영역 - 근무일이면 시간 표시, 휴무일이면 공간만 비워둠 */}
        <Box sx={{ minWidth: '160px', display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
          {isWorkDay && startTime && endTime ? (
            <Typography variant='body1' color='text.secondary'>
              {formatTime(startTime)} ~ {formatTime(endTime)}
            </Typography>
          ) : (
            <Box sx={{ minWidth: '160px' }} />
          )}
        </Box>
        {/* 근무타입 Chip */}
        <Box
          sx={{
            width: 8.3,
            height: 8.3,
            borderRadius: '50%',
            backgroundColor:
              event.extendedProps?.calendar === CALENDAR_TYPES.WORK_DAY
                ? theme.palette.info.main
                : theme.palette.success.main
          }}
        />
        {/* Content */}
        {content && (
          <Typography variant='body2' color='text.secondary'>
            {content}
          </Typography>
        )}
      </Box>
    )
  }

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* 월 단위 이동 상단바 */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: 4,
          p: 6,
          borderBottom: `1px solid ${theme.palette.divider}`
        }}
      >
        <div>
          <IconButton onClick={handlePrevMonth} size='small'>
            <i className='tabler-chevron-left' />
          </IconButton>
          <IconButton onClick={handleNextMonth} size='small'>
            <i className='tabler-chevron-right' />
          </IconButton>
        </div>
        <Typography variant='h4'>{formatMonthYear(currentMonth)}</Typography>

        <IconButton
          color='text.secondary'
          size='small'
          onClick={handleDeleteSelected}
          disabled={selectedEventIds.length === 0}
          sx={{ '&:hover': { backgroundColor: 'secondary.lighterOpacity' }, p: 2, borderRadius: '6px', ml: 'auto' }}
        >
          <i className='tabler-trash text-[22px]' />
        </IconButton>
      </Box>

      {/* 일정 리스트 - 스크롤 가능 */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          minHeight: 0,
          ...(sortedDates.length === 0 && {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          })
        }}
      >
        {sortedDates.length === 0 ? (
          <NoContentCard message={EMPTY_EVENTS_MESSAGE} sx={{ boxShadow: 'none' }} />
        ) : (
          <List sx={{ p: 0 }}>
            {sortedDates.map((dateKey, index) => (
              <Box key={dateKey}>
                <ListItem
                  sx={{
                    backgroundColor: 'action.hover',
                    py: 0.5,
                    px: 4,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    ...(index > 0 && { borderTop: `1px solid ${theme.palette.divider}` }),
                    borderBottom: `1px solid ${theme.palette.divider}`
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Checkbox
                      edge='start'
                      checked={groupedEvents[dateKey].every(event => selectedEventIds.includes(event.id))}
                      indeterminate={
                        groupedEvents[dateKey].some(event => selectedEventIds.includes(event.id)) &&
                        !groupedEvents[dateKey].every(event => selectedEventIds.includes(event.id))
                      }
                      disabled={isPastDate(dateKey)}
                      onChange={() => handleDateCheckboxChange(dateKey)}
                      onClick={e => e.stopPropagation()}
                    />
                    <Typography variant='body1' color='text.primary'>
                      {formatDate(dateKey)}
                    </Typography>
                  </Box>
                  <Typography variant='body2' color='text.primary'>
                    {getWeekday(dateKey)}
                  </Typography>
                </ListItem>
                {groupedEvents[dateKey].map((event, eventIndex) => (
                  <Box key={event.id}>
                    <ListItem disablePadding>
                      <ListItemButton
                        onClick={e => handleEventClick(event, e)}
                        sx={{
                          '&:hover': {
                            backgroundColor: 'action.hover'
                          },
                          px: 3,
                          py: 2,
                          display: 'flex',
                          justifyContent: 'flex-start',
                          alignItems: 'center'
                        }}
                      >
                        {renderEventContent(event)}
                      </ListItemButton>
                    </ListItem>
                    {index === sortedDates.length - 1 && eventIndex === groupedEvents[dateKey].length - 1 && (
                      <Divider sx={{ borderColor: theme.palette.divider }} />
                    )}
                  </Box>
                ))}
              </Box>
            ))}
          </List>
        )}
      </Box>

      {/* 저장 버튼 박스 - 하단 고정 */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          p: 6,
          paddingRight: 0,
          borderTop: `1px solid ${theme.palette.divider}`,
          flexShrink: 0
        }}
      >
        <Button variant='contained' color='primary' onClick={handleSave}>
          저장
        </Button>
      </Box>

      {/* 삭제 확인 다이얼로그 */}
      <AlertTwc
        title={DELETE_DIALOG.TITLE}
        message={DELETE_DIALOG.MESSAGE}
        isOpen={deleteConfirmOpen}
        useCancel={true}
        callbackAlertEvent={handleDeleteConfirm}
      />

      {/* 삭제 성공 메시지 */}
      <AlertTwc
        message={DELETE_SUCCESS_MESSAGE}
        isOpen={deleteSuccessOpen}
        callbackAlertEvent={handleDeleteSuccessClose}
      />
    </Box>
  )
}

export default EventList
