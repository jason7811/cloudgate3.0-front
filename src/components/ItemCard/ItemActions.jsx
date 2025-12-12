import { Box, Divider } from '@mui/material'

/**
 * ItemActions - 아이템 액션 영역 컴포넌트
 *
 * @param {ReactNode} children - 액션 버튼/링크들
 * @param {boolean} showDivider - 구분선 표시 여부 (기본값: false)
 * @param {string} dividerPosition - 구분선 위치 'left' | 'right' (기본값: 'left')
 * @param {string} alignItems - 정렬 방식 (기본값: 'stretch')
 * @param {number} gap - 간격 (기본값: '24px')
 * @param {object} sx - 추가 스타일 (optional)
 */
export const ItemActions = ({
  children,
  showDivider = false,
  dividerPosition = 'left',
  alignItems = 'stretch',
  gap = '24px',
  sx = {}
}) => {
  return (
    <Box sx={{ display: 'flex', alignItems, gap, ...sx }}>
      {showDivider && dividerPosition === 'left' && <Divider orientation='vertical' flexItem />}
      {children}
      {showDivider && dividerPosition === 'right' && <Divider orientation='vertical' flexItem />}
    </Box>
  )
}
