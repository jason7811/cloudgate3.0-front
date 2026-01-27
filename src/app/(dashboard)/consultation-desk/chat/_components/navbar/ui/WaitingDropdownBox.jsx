'use client'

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
import Divider from '@mui/material/Divider'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'

const WaitingDropdownBox = ({ waitingChats = [] }) => {
  // States
  const [open, setOpen] = useState(false)
  const [selectedMenu, setSelectedMenu] = useState('all') // 'all', 'talk', 'mail'

  // Refs
  const anchorRef = useRef(null)

  // Hooks
  const theme = useTheme()
  const { settings } = useSettings()

  // 대기 중인 상담 데이터 계산
  const waitingCount = waitingChats.length

  // 톡 상담 대기중 (categoryType이 'TALK'인 것들)
  const talkWaitingCount = waitingChats.filter(chat => chat.category?.categoryType === 'TALK').length
  const webChatCount = waitingChats.filter(chat => chat.moduleChannel?.channelName === 'WEB_CHAT').length
  const naverTalkCount = waitingChats.filter(chat => chat.moduleChannel?.channelName === 'NAVER_TALK').length
  const kakaoTalkCount = waitingChats.filter(chat => chat.moduleChannel?.channelName === 'KAKAO_TALK').length

  const handleDropdownOpen = () => {
    !open ? setOpen(true) : setOpen(false)
  }

  const handleDropdownClose = event => {
    if (anchorRef.current && anchorRef.current.contains(event?.target)) {
      return
    }

    setOpen(false)
  }

  const handleMenuSelect = menuType => {
    setSelectedMenu(menuType)
    handleDropdownClose()
  }

  return (
    <>
      <Box
        ref={anchorRef}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'primary.main',
          borderRadius: '30px',
          p: 1,
          width: '80px',
          px: '12px',
          py: '6px',
          gap: '14px',
          cursor: 'pointer'
        }}
        onClick={handleDropdownOpen}
      >
        <i className='tabler-message-circle' style={{ fontSize: '20px', color: theme.palette.primary.contrastText }} />
        <Typography variant='body2Medium' color='text.white'>
          {waitingCount >= 999 ? '999+' : waitingCount}
        </Typography>
      </Box>
      <Popper
        open={open}
        transition
        disablePortal
        placement='bottom'
        anchorEl={anchorRef.current}
        className='min-is-[240px] !mbs-3 z-[1]'
        modifiers={[
          {
            name: 'offset',
            options: {
              offset: [6, -8]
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
              sx={{ width: '218px' }}
            >
              <ClickAwayListener onClickAway={e => handleDropdownClose(e)}>
                <MenuList
                  sx={{
                    padding: 0,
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
                    onClick={() => handleMenuSelect('all')}
                    sx={{
                      paddingBlock: 0,
                      gap: '5px',
                      px: 2,
                      py: 2,
                      '&:hover': {
                        backgroundColor: 'var(--mui-palette-primary-lightOpacity)'
                      }
                    }}
                  >
                    <i
                      className='tabler-layout-grid'
                      style={{
                        fontSize: '18px',
                        color: selectedMenu === 'all' ? theme.palette.primary.main : theme.palette.text.main
                      }}
                    />
                    <Typography variant='body2Medium' color={selectedMenu === 'all' ? 'primary.main' : 'text.main'}>
                      대기 중인 상담 {waitingCount}
                    </Typography>
                  </MenuItem>
                  <Divider
                    component='li'
                    sx={{ margin: '0 !important', marginTop: '0 !important', marginBottom: '0 !important' }}
                  />
                  <MenuItem
                    onClick={() => handleMenuSelect('talk')}
                    sx={{
                      paddingBlock: 0,
                      gap: '5px',
                      px: 2,
                      py: 2,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: 0,
                      '&:hover': {
                        backgroundColor: 'var(--mui-palette-primary-lightOpacity)'
                      }
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px', py: 1 }}>
                      <i
                        className='tabler-message-circle-2'
                        style={{
                          fontSize: '18px',
                          color: selectedMenu === 'talk' ? theme.palette.primary.main : theme.palette.text.main
                        }}
                      />
                      <Typography variant='body2Medium' color={selectedMenu === 'talk' ? 'primary.main' : 'text.main'}>
                        톡 상담 대기중 ({talkWaitingCount})
                      </Typography>
                    </Box>{' '}
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '5px', py: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', py: 1 }}>
                        <Typography variant='body2' color={selectedMenu === 'talk' ? 'primary.main' : 'text.main'}>
                          웹챗 ({webChatCount})
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', py: 1 }}>
                        <Typography variant='body2' color={selectedMenu === 'talk' ? 'primary.main' : 'text.main'}>
                          네이버톡톡 ({naverTalkCount})
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', py: 1 }}>
                        <Typography variant='body2' color={selectedMenu === 'talk' ? 'primary.main' : 'text.main'}>
                          카카오톡 상담톡 ({kakaoTalkCount})
                        </Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                  <MenuItem
                    onClick={() => handleMenuSelect('mail')}
                    disabled
                    sx={{
                      paddingBlock: 0,
                      gap: '5px',
                      px: 2,
                      py: 2,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: 1,
                      '&:hover': {
                        backgroundColor: 'var(--mui-palette-primary-lightOpacity)'
                      }
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px', py: 1 }}>
                      <i
                        className='tabler-mail'
                        style={{
                          fontSize: '18px',
                          color: selectedMenu === 'mail' ? theme.palette.primary.main : theme.palette.text.main
                        }}
                      />
                      <Typography variant='body2Medium' color={selectedMenu === 'mail' ? 'primary.main' : 'text.main'}>
                        메일 상담 대기중 (0)
                      </Typography>
                    </Box>
                  </MenuItem>
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
    </>
  )
}

export default WaitingDropdownBox
