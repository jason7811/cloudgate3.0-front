import { Box, Chip } from '@mui/material'

/**
 * StatusBadge - 상태 표시 배지 컴포넌트
 *
 * @param {string} label - 배지에 표시할 텍스트
 * @param {string} variant - 'survey' | 'assistant' (width 조정용)
 * @param {function} getStyles - 스타일을 반환하는 함수 (theme) => ({ backgroundColor, color })
 */
export const StatusBadge = ({ label, variant = 'survey', getStyles }) => {
  const widthMap = {
    survey: '59px',
    assistant: '74px'
  }

  const width = widthMap[variant] || widthMap.survey

  return (
    <Box sx={{ mr: 4 }}>
      <Chip
        label={label}
        size='small'
        sx={theme => ({
          width,
          height: 'auto',
          py: '3px',
          px: 3,
          borderRadius: '4px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          '& .MuiChip-label': {
            padding: 0,
            fontSize: theme.typography.BadgeLabel.fontSize,
            lineHeight: theme.typography.body1.lineHeight,
            textAlign: 'center',
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          },
          ...(getStyles ? getStyles(theme) : {})
        })}
      />
    </Box>
  )
}
