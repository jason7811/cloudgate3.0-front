import { Box, Button } from '@mui/material'

/**
 * ItemEditDeleteButtons - 수정/삭제 버튼 컴포넌트
 *
 * @param {boolean} disabled - 버튼 비활성화 여부
 * @param {function} onEdit - 수정 버튼 클릭 핸들러 (optional)
 * @param {function} onDelete - 삭제 버튼 클릭 핸들러 (optional)
 * @param {object} sx - 추가 스타일 (optional)
 */
export const ItemEditDeleteButtons = ({ disabled = false, onEdit, onDelete, sx = {} }) => {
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
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignSelf: 'flex-center',
        gap: '4px',
        ...sx
      }}
    >
      <Button variant='none' size='small' disabled={disabled} sx={buttonSx} onClick={onEdit}>
        <i className='tabler-edit text-[18px] mr-1' />
        수정
      </Button>
      <Button variant='none' size='small' disabled={disabled} sx={buttonSx} onClick={onDelete}>
        <i className='tabler-trash text-[18px] mr-1' />
        삭제
      </Button>
    </Box>
  )
}

