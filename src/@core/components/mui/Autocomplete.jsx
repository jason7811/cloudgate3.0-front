// React imports
import { forwardRef } from 'react'

// MUI imports
import Paper from '@mui/material/Paper'
import Autocomplete from '@mui/material/Autocomplete'

const CustomAutocomplete = forwardRef((props, ref) => {
  return (
    // eslint-disable-next-line lines-around-comment
    <Autocomplete
      {...props}
      ref={ref}
      noOptionsText={props.noOptionsText ?? '검색 결과가 없습니다.'}
      slots={{
        ...props.slots,
        paper: props.slots?.paper ?? (p => <Paper {...p} />)
      }}
    />
  )
})

export default CustomAutocomplete
