'use client'

import { useState, useEffect } from 'react'
import { Box } from '@mui/material'
import Button from '@mui/material/Button'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import BrandSelectCustom from '../../shared/BrandSelectCustom'

const LeftMenuHeader = ({ brandInfosFromStore, branchSelectValue, onBranchSelectChange, onActionButtonClick }) => {
  const [activeButton, setActiveButton] = useState('talk') // 'talk', 'ready', 'menu'
  const [menuAnchorEl, setMenuAnchorEl] = useState(null)
  const [selectedMenuValue, setSelectedMenuValue] = useState(null) // '회의중', '식사중', '타업무', '휴식중'
  const [prevActiveButton, setPrevActiveButton] = useState('talk')
  const menuOpen = Boolean(menuAnchorEl)

  // 다른 탭으로 갔다가 기타 탭으로 돌아오면 초기화
  useEffect(() => {
    // 이전에 'menu'가 아니었고, 현재 'menu'로 변경되었을 때 초기화
    if (prevActiveButton !== 'menu' && activeButton === 'menu') {
      setSelectedMenuValue(null)
    }
    setPrevActiveButton(activeButton)
  }, [activeButton, prevActiveButton])

  const handleButtonClick = buttonType => {
    if (buttonType === 'menu') {
      setActiveButton('menu')
      onActionButtonClick?.()
      return
    }
    setActiveButton(buttonType)
    onActionButtonClick?.()
  }

  const handleChevronClick = event => {
    setMenuAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setMenuAnchorEl(null)
  }

  const handleMenuSelect = value => {
    setSelectedMenuValue(value)
    handleMenuClose()
    onActionButtonClick?.()
  }

  return (
    <Box
      borderBottom={1}
      borderColor='divider'
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '8px',
        p: '12px',
        py: '16px'
      }}
    >
      <Box sx={{ flexShrink: 0, width: '180px' }}>
        <BrandSelectCustom
          listData={{
            id: 'select',
            data: brandInfosFromStore
          }}
          value={branchSelectValue}
          useAll={true}
          callbackData={onBranchSelectChange}
        />
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: '4px' }}>
        {/* 첫 번째 버튼: 톡상담 / message-circle 아이콘 */}
        <Button
          variant={activeButton === 'talk' ? 'contained' : 'tonal'}
          color={activeButton === 'talk' ? 'success' : 'secondary'}
          size='small'
          onClick={() => handleButtonClick('talk')}
          sx={{
            width: activeButton === 'talk' ? '80px' : '30px',
            minWidth: activeButton === 'talk' ? '80px' : '30px',
            height: '30px',
            p: 0,
            borderRadius: '6px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          {activeButton === 'talk' ? (
            '톡상담'
          ) : (
            <i
              className='tabler-message-circle'
              style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }}
            />
          )}
        </Button>

        {/* 두 번째 버튼: 상담 준비 / 시계 아이콘 */}
        <Button
          variant={activeButton === 'ready' ? 'contained' : 'tonal'}
          color={activeButton === 'ready' ? 'secondary' : 'secondary'}
          size='small'
          onClick={() => handleButtonClick('ready')}
          sx={{
            width: activeButton === 'ready' ? '80px' : '30px',
            minWidth: activeButton === 'ready' ? '80px' : '30px',
            height: '30px',
            p: 0,
            borderRadius: '6px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          {activeButton === 'ready' ? (
            '상담 준비'
          ) : (
            <i className='tabler-clock' style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }} />
          )}
        </Button>

        {/* 세 번째 버튼: 기타 / 점3개 아이콘 */}
        {activeButton === 'menu' ? (
          <>
            <Button
              variant='contained'
              color='warning'
              size='small'
              onClick={handleChevronClick}
              sx={{
                width: '80px',
                height: '30px',
                p: 0,
                borderRadius: '6px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              {selectedMenuValue || '기타'}
              <i
                className='tabler-chevron-down'
                style={{ fontSize: '16px', color: 'var(--mui-palette-warning-contrastText)' }}
              />
            </Button>
            <Menu
              anchorEl={menuAnchorEl}
              open={menuOpen}
              onClose={handleMenuClose}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right'
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right'
              }}
            >
              <MenuItem onClick={() => handleMenuSelect('회의중')}>회의중</MenuItem>
              <MenuItem onClick={() => handleMenuSelect('식사중')}>식사중</MenuItem>
              <MenuItem onClick={() => handleMenuSelect('타업무')}>타업무</MenuItem>
              <MenuItem onClick={() => handleMenuSelect('휴식중')}>휴식중</MenuItem>
            </Menu>
          </>
        ) : (
          <Button
            variant='tonal'
            color='secondary'
            size='small'
            onClick={() => handleButtonClick('menu')}
            sx={{
              width: '30px',
              minWidth: '30px',
              height: '30px',
              p: 0,
              borderRadius: '6px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <i className='tabler-dots' style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }} />
          </Button>
        )}
      </Box>
    </Box>
  )
}

export default LeftMenuHeader
