import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

const InfoBox = ({ children, content }) => {
  // content가 배열인 경우 처리
  const renderContent = () => {
    if (Array.isArray(content)) {
      return (
        <>
          {content.map((item, index) => {
            const isLastItem = index === content.length - 1
            return (
              <Typography
                key={index}
                variant='body2'
                sx={{
                  whiteSpace: 'pre-line',
                  color: isLastItem ? 'primary.main' : 'inherit',
                  mb: index < content.length - 1 ? 0 : 0
                }}
              >
                {item}
              </Typography>
            )
          })}
        </>
      )
    }
    // 문자열인 경우 기존 방식 유지
    return (
      <Typography variant='body2' sx={{ whiteSpace: 'pre-line' }}>
        {content}
      </Typography>
    )
  }

  return (
    <Box
      sx={{ backgroundColor: 'secondary.lighterOpacity', px: 5, py: 6, gap: 2, borderRadius: 1, width: CONTENT_WIDTH }}
    >
      {content ? renderContent() : children}
    </Box>
  )
}

export default InfoBox
