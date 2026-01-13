'use client'

import { Box, Button, Divider } from '@mui/material'

/**
 * ItemActions - 아이템 액션 영역 컴포넌트
 *
 * @param {boolean} showDivider - 구분선 표시 여부 (기본값: false)
 * @param {object} hasButtons - 버튼 핸들러 객체 { onView, onEdit, onDelete, disabled } (optional)
 * @param {ReactNode} children - 추가 액션 컴포넌트들 (optional)
 * @param {object} sx - 추가 스타일 (optional)
 */
export const ItemActions = ({ showDivider = false, hasButtons, sx = {} }) => {
  const hasButtonHandlers = hasButtons && (hasButtons.onView || hasButtons.onEdit || hasButtons.onDelete)

  const buttonSx = theme => ({
    color: theme.palette.text.secondary,
    py: '5px',
    px: 0,
    minWidth: 0,
    '&.MuiButton-root': {
      paddingLeft: 0,
      paddingRight: 0
    }
  })

  return (
    <Box sx={{ display: 'flex', gap: '24px', ...sx }}>
      {showDivider && <Divider orientation='vertical' flexItem />}
      {hasButtonHandlers && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignSelf: 'flex-center',
            gap: '4px'
          }}
        >
          {hasButtons.onView && (
            <Button variant='none' size='small' sx={buttonSx} onClick={hasButtons.onView}>
              <i className='tabler-search text-[18px] mr-1' />
              보기
            </Button>
          )}
          {hasButtons.onEdit && (
            <Button
              variant='none'
              size='small'
              disabled={hasButtons.disabled}
              sx={buttonSx}
              onClick={hasButtons.onEdit}
            >
              <i className='tabler-edit text-[18px] mr-1' />
              수정
            </Button>
          )}
          {hasButtons.onDelete && (
            <Button
              variant='none'
              size='small'
              disabled={hasButtons.disabled}
              sx={buttonSx}
              onClick={hasButtons.onDelete}
            >
              <i className='tabler-trash text-[18px] mr-1' />
              삭제
            </Button>
          )}
        </Box>
      )}
    </Box>
  )
}
