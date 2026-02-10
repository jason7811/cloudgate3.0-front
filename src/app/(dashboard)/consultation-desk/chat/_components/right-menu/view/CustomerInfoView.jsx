import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

const CustomerInfoView = () => {
  return (
    <div>
      <Box sx={{ display: 'flex', flexDirection: 'column', py: '17px', pl: 6, pr: 3 }}>
        <Typography variant='body1Medium'>고객 정보</Typography>
      </Box>
    </div>
  )
}

export default CustomerInfoView
