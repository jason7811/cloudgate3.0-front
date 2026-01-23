import { Box, Typography } from '@mui/material'

/**
 * ItemInfo - 아이템 정보 영역 컴포넌트
 *
 * @param {string|ReactNode} title - 제목
 * @param {string|ReactNode} subtitle - 부제목 (optional)
 * @param {Array} metaItems - 메타 정보 배열 [{ label, value, labelColor, valueColor }] (optional)
 * @param {number|string} width - 정보 영역 너비 (optional, 기본값: '640px')
 * @param {object} sx - 추가 스타일 (optional)
 */
export const ItemInfo = ({ title, subtitle, hasButtons, metaItems = [], width = '640px', sx = {} }) => {
  console.log('ItemInfo hasButtons : ', hasButtons)
  return (
    <Box sx={{ width, flex: 1, display: 'flex', flexDirection: 'column', gap: 2, ...sx }}>
      {/* 제목 */}
      {title && <Typography variant='h6'>{title}</Typography>}

      {/* 부제목 */}
      {subtitle && (
        <Typography variant='body1' color='text.secondary'>
          {subtitle}
        </Typography>
      )}

      {/* 메타 정보 */}
      {metaItems.length > 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {metaItems.map((item, index) => (
            <Box key={index}>
              {item.label && (
                <Typography
                  variant='body1Medium'
                  component='span'
                  color={item.labelColor || 'primary.main'}
                  sx={{ whiteSpace: 'pre-line' }}
                >
                  {item.label}
                </Typography>
              )}
              {item.value && (
                <Typography
                  variant={item.valueVariant || 'body1'}
                  component='span'
                  color={item.valueColor || 'text.secondary'}
                  sx={{ ml: item.label ? 1 : 0, whiteSpace: 'pre-line' }}
                >
                  {item.value}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}
