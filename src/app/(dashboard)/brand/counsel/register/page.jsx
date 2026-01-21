import React from 'react'
import Grid from '@mui/material/Grid2'
import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import { BaseCard } from '@brand/components'


function CounselRegisterPage() {
  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <TitleHeader title='상담 유형 등록' subtitle='상담 유형을 등록할 수 있습니다.' />
      </Grid>
      <Grid size={12}>
        <BaseCard>
         <>네네</>
        </BaseCard>
      </Grid>
    </Grid>
  )
}

export default CounselRegisterPage