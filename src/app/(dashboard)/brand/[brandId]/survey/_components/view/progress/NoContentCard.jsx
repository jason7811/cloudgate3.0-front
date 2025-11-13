import Grid from '@mui/material/Grid2'
import React from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { BrandCard, BrandCardContent } from '@/@brand/components'

export const NoContentCard = () => {
  return (
    <>
      <BrandCard sx={{ height: '260px' }}>
        <BrandCardContent
          sx={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Grid container justifyContent='center' alignItems='center' flexDirection='column' spacing='20px'>
            <Box
              sx={{
                backgroundColor: 'secondary.lightOpacity',
                p: '10px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <i className='tabler-mood-sad text-[24px] text-extra-main' />
            </Box>
            <Typography variant='body1' color='textDisabled' align='center'>
              등록된 설문조사가 없습니다. <br />
              설문조사 등록에서 설문을 추가해 주세요.
            </Typography>
          </Grid>
        </BrandCardContent>
      </BrandCard>
    </>
  )
}
