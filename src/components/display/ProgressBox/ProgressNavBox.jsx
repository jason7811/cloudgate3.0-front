'use client'

import { useRouter } from 'next/navigation'

import { Box, Typography } from '@mui/material'

/**
 * ProgressNavBox - 네비게이션 박스 컴포넌트
 *
 * @param {Array} items - 항목 배열 [{ icon, text, href?, onClick? }]
 * @param {number} selectedIndex - 선택된 항목 인덱스 (0부터 시작)
 */
const ProgressNavBox = ({ items = [], selectedIndex = 0 }) => {
  const router = useRouter()

  const handleItemClick = (item, index) => {
    if (item.href) {
      router.push(item.href)
    } else if (item.onClick) {
      item.onClick(index)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, width: '240px', padding: '24px' }}>
      {items.map((item, index) => {
        const isSelected = index === selectedIndex

        // 선택된 항목과 선택되지 않은 항목의 스타일
        const iconBoxSx = {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '8px !important',
          borderRadius: '6px',
          '& svg, & i': {
            fontSize: '22px'
          },
          ...(isSelected
            ? {
                backgroundColor: 'var(--mui-palette-primary-main)',
                color: 'var(--mui-palette-primary-contrastText)',
                boxShadow: 'var(--mui-customShadows-primary-sm)'
              }
            : {
                backgroundColor: 'var(--mui-palette-secondary-lightOpacity)',
                color: 'var(--mui-palette-secondary-main)'
              })
        }

        const isClickable = item.href || item.onClick

        return (
          <Box
            key={index}
            onClick={() => isClickable && handleItemClick(item, index)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              padding: 1,
              borderRadius: '6px',
              cursor: isClickable ? 'pointer' : 'default',
              '&:hover': isClickable
                ? {
                    backgroundColor: 'var(--mui-palette-action-hover)'
                  }
                : {}
            }}
          >
            {/* 아이콘 박스 */}
            <Box sx={iconBoxSx}>{typeof item.icon === 'string' ? <i className={item.icon} /> : item.icon}</Box>
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              {/* 텍스트 */}
              <Typography variant='body1Medium' color='text.primary' sx={{ flex: 1, marginLeft: '4px' }}>
                {item.text}
              </Typography>
              {item.textCount !== undefined && item.maxCount !== undefined && (
                <Typography variant='body2' color='text.disabled' sx={{ flex: 1, marginLeft: '4px' }}>
                  (
                  <Typography variant='body2' component='span' color='error.main'>
                    {item.textCount}
                  </Typography>
                  /{item.maxCount})
                </Typography>
              )}
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

export default ProgressNavBox
