'use client'

import { Box, Typography } from '@mui/material'

import { MAX_CONTENT_WIDTH, MIN_CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

/**
 * 설문 항목 추가 버튼 컴포넌트
 */
const AddBoxButton = ({ onClick, children }) => {
  return (
    <Box
      width='100%'
      maxWidth={MAX_CONTENT_WIDTH}
      minWidth={MIN_CONTENT_WIDTH}
      height='63px'
      border={1}
      borderColor='customColors.inputBorder'
      borderRadius='6px'
      px='11px'
      backgroundColor='secondary.lighterOpacity'
      display='flex'
      alignItems='center'
      justifyContent='center'
      sx={{ gap: '10px', cursor: 'pointer', '&:hover': { backgroundColor: 'secondary.lightOpacity' } }}
      onClick={onClick}
    >
      <i className='tabler-square-plus text-[20px]' style={{ color: 'var(--mui-palette-primary-main)' }} />
      <Typography variant='h6' color='primary.main'>
        {children}
      </Typography>
    </Box>
  )
}

export default AddBoxButton
