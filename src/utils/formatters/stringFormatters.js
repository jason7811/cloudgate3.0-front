import { Typography } from '@mui/material'

// 콤마로 구분된 문자열로 변환하는 함수

// API payload 생성용
export const formatCheckedItems = checkedItems => {
  return Array.isArray(checkedItems) ? checkedItems.join(',') : ''
}

// 테이블 셀 렌더링용
const commaConvertToList = list => {
  const nameString = list?.length > 0 ? list.map(item => item.name).join(', ') : '-'

  return <Typography component='span'>{nameString}</Typography>
}

const stringFormatters = { commaConvertToList }

export default stringFormatters
