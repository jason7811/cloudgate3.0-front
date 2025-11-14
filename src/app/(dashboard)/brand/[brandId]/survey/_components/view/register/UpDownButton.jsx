'use client'

import Box from '@mui/material/Box'

// ** 설문조사 질문 위치 변경 컴포넌트
const UpDownButton = ({ icon, direction, itemId, items, onItemsChange }) => {
  const handleClick = () => {
    if (!items || !onItemsChange || !itemId) return

    const currentIndex = items.findIndex(item => item.id === itemId)
    if (currentIndex === -1) return

    if (direction === 'up' && currentIndex > 0) {
      const newItems = [...items]
      const temp = newItems[currentIndex]
      newItems[currentIndex] = newItems[currentIndex - 1]
      newItems[currentIndex - 1] = temp
      onItemsChange(newItems)
    } else if (direction === 'down' && currentIndex < items.length - 1) {
      const newItems = [...items]
      const temp = newItems[currentIndex]
      newItems[currentIndex] = newItems[currentIndex + 1]
      newItems[currentIndex + 1] = temp
      onItemsChange(newItems)
    }
  }

  return (
    <Box
      border={1}
      borderColor='customColors.inputBorder'
      bgcolor='background.paper'
      component='button'
      borderRadius='6px'
      onClick={handleClick}
      sx={{
        width: '30px',
        height: '30px',
        cursor: 'pointer',
        '&:hover': {
          borderColor: 'primary.main',
          '& i': {
            color: 'var(--mui-palette-primary-main) !important'
          }
        }
      }}
    >
      <i className={`${icon} text-[16px] text-[var(--mui-palette-text-primary)]`} />
    </Box>
  )
}

export default UpDownButton
