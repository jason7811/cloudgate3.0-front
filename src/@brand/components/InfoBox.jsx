import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

const InfoBox = ({ children, content, width = CONTENT_WIDTH, title, icon }) => {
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
      <Typography variant='body2' color='text.secondary' sx={{ whiteSpace: 'pre-line' }}>
        {content}
      </Typography>
    )
  }

  return (
    <Box sx={{ backgroundColor: 'secondary.lighterOpacity', px: 5, py: 6, gap: 2, borderRadius: 1, width }}>
      {/* 타이틀 영역 */}
      {(title || icon) && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: content || children ? 2 : 0 }}>
          {icon && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                '& i, & svg': {
                  fontSize: '20px',
                  width: '20px',
                  height: '20px',
                  color: 'var(--mui-palette-primary-main)'
                }
              }}
            >
              {typeof icon === 'string' ? <i className={icon} /> : icon}
            </Box>
          )}
          {title && (
            <Typography variant='body1Medium' color='text.primary' sx={{ textAlign: 'left' }}>
              {title}
            </Typography>
          )}
        </Box>
      )}

      {/* 컨텐츠 영역 */}
      {content ? renderContent() : children}
    </Box>
  )
}

export default InfoBox
