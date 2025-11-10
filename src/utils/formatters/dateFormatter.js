import { format } from 'date-fns'
import { Typography } from '@mui/material'

// 날짜 포맷 변환 (yyyy.MM.dd HH:mm:ss)
const dateConvertToList = date => {
  try {
    if (!date) return '-'

    const tempDate = new Date(date)

    if (isNaN(tempDate.getTime())) return '-'

    const day = format(tempDate, 'yyyy.MM.dd')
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

const dateFormatters = { dateConvertToList }

export default dateFormatters
