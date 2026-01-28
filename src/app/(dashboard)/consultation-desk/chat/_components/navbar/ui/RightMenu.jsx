import React, { useMemo } from 'react'
import Grid from '@mui/material/Grid2'
import Typography from '@mui/material/Typography'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'
import Box from '@mui/material/Box'
import WaitingDropdownBox from './WaitingDropdownBox'
import { useSelector } from 'react-redux'

const RightMenu = ({ waitingChats = [] }) => {
  // Redux
  const brandInfosFromStore = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? null)

  // 툴팁 컨텐츠 생성
  const tooltipContent = useMemo(() => {
    if (brandInfosFromStore.length === 0) {
      return '상담 인입 지점 (0개)'
    }

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, alignItems: 'flex-start', textAlign: 'left' }}>
        <Typography variant='Tooltip' color='text.white' sx={{ fontWeight: 600 }}>
          상담 인입 지점 ({brandInfosFromStore.length})
        </Typography>
        {brandInfosFromStore.map((point, index) => (
          <Typography key={point.id} variant='Tooltip' color='text.white'>
            ∙ {point.name}
          </Typography>
        ))}
      </Box>
    )
  }, [brandInfosFromStore])

  return (
    <Grid container flexDirection='row' alignItems='center' justifyContent='center' gap={4}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        <WaitingDropdownBox waitingChats={waitingChats} />
        <InfoTooltip content={tooltipContent} sx={{ ml: 1 }} />
      </Box>
    </Grid>
  )
}

export default RightMenu
