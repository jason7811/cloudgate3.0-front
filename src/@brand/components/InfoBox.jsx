import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

const InfoBox = ({ children }) => {
  return (
    <Box
      sx={{ backgroundColor: 'secondary.lighterOpacity', px: 5, py: 6, gap: 2, borderRadius: 1, width: CONTENT_WIDTH }}
    >
      {children}
    </Box>
  )
}

export default InfoBox
