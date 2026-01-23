'use client'

/**
 * 설문조사 질문 위치 변경 버튼 컴포넌트
 * 질문 항목의 순서를 위/아래로 이동시키는 버튼
 */
import Box from '@mui/material/Box'

const UpDownButton = ({ icon, direction, itemId, items, onItemsChange }) => {
  // 위/아래 이동 핸들러
  const handleClick = () => {
    if (!items || !onItemsChange || !itemId) return

    const currentIndex = items.findIndex(item => item.id === itemId)

    if (currentIndex === -1) return

    // 위로 이동
    if (direction === 'up' && currentIndex > 0) {
      const newItems = [...items]
      const temp = newItems[currentIndex]

      newItems[currentIndex] = newItems[currentIndex - 1]
      newItems[currentIndex - 1] = temp
      onItemsChange(newItems)
    }

    // 아래로 이동
    else if (direction === 'down' && currentIndex < items.length - 1) {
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
      borderColor='secondary.main'
      bgcolor='background.paper'
      component='button'
      borderRadius='6px'
      onClick={handleClick}
      sx={{
        width: '30px',
        height: '30px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        '&:hover': {
          borderColor: 'primary.main',
          '& i': {
            color: 'var(--mui-palette-primary-main) !important'
          }
        }
      }}
    >
      <i className={`${icon} text-[20px] text-[var(--mui-palette-secondary-main)]`} />
    </Box>
  )
}

export default UpDownButton
