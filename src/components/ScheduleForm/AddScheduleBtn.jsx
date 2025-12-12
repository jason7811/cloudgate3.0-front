'use client'

/* MUI Imports */
import Grid from '@mui/material/Grid2'
import { Button } from '@mui/material'

const AddScheduleBtn = ({ onClick, disabled }) => {
  return (
    <Grid size={{ xs: 12 }}>
      <Button
        variant='tonal'
        color='primary'
        size='small'
        sx={{ px: '14px', py: '6px' }}
        onClick={onClick}
        disabled={disabled}
      >
        운영 일정 추가
      </Button>
    </Grid>
  )
}

export default AddScheduleBtn
