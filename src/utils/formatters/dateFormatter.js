import { format } from 'date-fns'
import { Typography } from '@mui/material'

// 날짜 포맷 변환 (yyyy.MM.dd HH:mm:ss) - JSX 반환
const dateConvertToList = date => {
  try {
    if (!date) return '-'

    const tempDate = new Date(date)

    if (isNaN(tempDate.getTime())) return '-'

    const day = format(tempDate, 'yyyy-MM-dd')
    const time = format(tempDate, 'HH:mm:ss')

    return (
      <>
        <Typography component='span'>{day}</Typography>
        <Typography component='span' color='secondary'>
          {' ' + time}
        </Typography>
      </>
    )
  } catch (error) {
    console.error('Date conversion error:', error)

    return '-'
  }
}

// 날짜와 시간을 분리하여 객체로 반환 (범용적 사용)
const dateTimeToObject = dateTimeString => {
  try {
    if (!dateTimeString) return { date: null, time: null }

    // 문자열 형식인 경우 (예: '2024-01-09 11:30:15')
    if (typeof dateTimeString === 'string' && dateTimeString.includes(' ')) {
      const [date, time] = dateTimeString.split(' ')

      return { date, time }
    }

    // Date 객체나 ISO 문자열인 경우
    const tempDate = new Date(dateTimeString)

    if (isNaN(tempDate.getTime())) return { date: null, time: null }

    const date = format(tempDate, 'yyyy-MM-dd')
    const time = format(tempDate, 'HH:mm:ss')

    return { date, time }
  } catch (error) {
    console.error('Date conversion error:', error)

    return { date: null, time: null }
  }
}

const dateFormatters = { dateConvertToList, dateTimeToObject }

export default dateFormatters
