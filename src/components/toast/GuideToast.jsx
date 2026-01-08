'use client'

import { Box, Typography, IconButton } from '@mui/material'
import { useTheme } from '@mui/material/styles'

const GuideToast = ({ title, content, icon = 'tabler-info-circle', onClose }) => {
  const theme = useTheme()

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        padding: '16px',
        width: '310px',
        maxWidth: '310px',
        minWidth: '310px',
        backgroundColor: theme.palette.background.paper,
        borderRadius: '6px',
        boxShadow: theme.shadows[4]
      }}
    >
      {/* 왼쪽 영역: (아이콘 + 타이틀) + 컨텐츠 */}
      <Box sx={{ flex: 1, minWidth: 0, paddingRight: onClose ? '32px' : 0 }}>
        {/* 첫 번째 줄: 아이콘 + 타이틀 */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            marginBottom: content ? '2px' : 0
          }}
        >
          {/* 왼쪽 아이콘 */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              flexShrink: 0
            }}
          >
            <i className={icon} style={{ fontSize: '18px', color: theme.palette.warning.main }} />
          </Box>

          {/* 타이틀 */}
          {title && (
            <Typography variant='body1' color='text.primary' sx={{ flex: 1, minWidth: 0 }}>
              {title}
            </Typography>
          )}
        </Box>

        {/* 두 번째 줄: 컨텐츠 */}
        {content && (
          <Box>
            <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
              {content}
            </Typography>
          </Box>
        )}
      </Box>

      {/* 오른쪽 위 엑스 버튼 */}
      {onClose && (
        <IconButton
          onClick={onClose}
          size='small'
          sx={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            color: theme.palette.text.secondary,
            flexShrink: 0,
            padding: '7px',
            '&:hover': {
              backgroundColor: theme.palette.action.hover
            }
          }}
        >
          <i className='tabler-x' style={{ fontSize: '20px' }} />
        </IconButton>
      )}
    </Box>
  )
}

export default GuideToast
