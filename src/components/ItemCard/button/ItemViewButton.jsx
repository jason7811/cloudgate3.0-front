import { Box, Button } from '@mui/material'

/**
 * ItemViewButton - 보기 버튼 컴포넌트
 *
 * @param {function} onClick - 클릭 핸들러 (optional)
 * @param {object} sx - 추가 스타일 (optional)
 */
export const ItemViewButton = ({ onClick, sx = {} }) => {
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
      <Button variant='none' size='small' sx={buttonSx} onClick={onClick}>
        <i className='tabler-search text-[18px] mr-1' />
        보기
      </Button>
    </Box>
  )
}

