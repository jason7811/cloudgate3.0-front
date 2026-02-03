'use client'

//! 현재 사용되지 않는 컴포넌트

// React Imports
import { useRef, useState } from 'react'

// MUI Imports
import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'
import Paper from '@mui/material/Paper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import MenuList from '@mui/material/MenuList'
import MenuItem from '@mui/material/MenuItem'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'
import { Badge } from '@mui/material'

const AlertDropdown = ({ anchorRef, open, onClose }) => {
  // Hooks
  const theme = useTheme()
  const { settings } = useSettings()

  const handleDropdownClose = event => {
    if (anchorRef?.current && anchorRef.current.contains(event?.target)) {
      return
    }

    onClose?.()
  }

  return (
    <Popper
      open={open}
      transition
      disablePortal={false}
      placement='bottom-end'
      anchorEl={anchorRef?.current}
      sx={{ zIndex: 1300 }}
      modifiers={[
        {
          name: 'offset',
          options: {
            offset: [10, 10]
          }
        }
      ]}
    >
      {({ TransitionProps }) => (
        <Fade
          {...TransitionProps}
          style={{
            transformOrigin: 'center top'
          }}
        >
          <Paper
            className={settings.skin === 'bordered' ? 'border shadow-none' : 'shadow-lg'}
            sx={{ width: '350px', maxHeight: '400px', overflowY: 'auto', p: 3 }}
          >
            <ClickAwayListener onClickAway={e => handleDropdownClose(e)}>
              <MenuList
                sx={{
                  padding: 0,
                  '& .MuiMenuItem-root': {
                    margin: 0,
                    '&:hover': {
                      backgroundColor: 'var(--mui-palette-primary-lightOpacity)'
                    }
                  },
                  '& .MuiMenuItem-root + .MuiDivider-root': {
                    marginTop: 0,
                    marginBottom: 0
                  },
                  '& .MuiMenuItem-root:not(:last-of-type)': {
                    marginBlockEnd: 0
                  }
                }}
              >
                <MenuItem
                  onClick={() => {}}
                  sx={{
                    borderRadius: 0,
                    paddingBlock: 0,
                    gap: '4px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 1,
                    '&:hover': {
                      backgroundColor: 'var(--mui-palette-primary-lightOpacity)'
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', py: 1 }}>
                    <Badge
                      color='error'
                      variant='dot'
                      sx={{
                        '& .MuiBadge-dot': {
                          width: '4px',
                          height: '4px',
                          minWidth: '4px'
                        }
                      }}
                    />
                    <Typography variant='mini500' color='text.primary'>
                      알림 항목 1
                    </Typography>
                  </Box>
                </MenuItem>
              </MenuList>
            </ClickAwayListener>
          </Paper>
        </Fade>
      )}
    </Popper>
  )
}

export default AlertDropdown
