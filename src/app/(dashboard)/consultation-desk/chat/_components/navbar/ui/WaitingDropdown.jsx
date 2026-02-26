'use client'

// React Imports
import { useMemo, useRef, useState } from 'react'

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
import { useSelector } from 'react-redux'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'

const WaitingDropdown = ({ waitingChats = [] }) => {
  // States
  const [open, setOpen] = useState(false)
  const [selectedMenu, setSelectedMenu] = useState('all') // 'all', 'talk', 'mail'
  const brandInfosFromStore = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? [])

  // 브랜드 배열 → moduleChannels → { code, desc } 리스트 (사용 중인 모듈 채널, code 기준 중복 제거)
  const channelList = useMemo(() => {
    if (!Array.isArray(brandInfosFromStore)) return []
    const byCode = new Map()
    brandInfosFromStore.forEach(brand => {
      const channels = brand?.moduleChannels ?? []
      channels.forEach(mc => {
        const code = mc?.channelName?.code
        const desc = mc?.channelName?.desc
        if (code && !byCode.has(code)) byCode.set(code, { code, desc: desc ?? code })
      })
    })
    return Array.from(byCode.values())
  }, [brandInfosFromStore])
  console.log(channelList)

  const anchorRef = useRef(null)
  const theme = useTheme()
  const { settings } = useSettings()

  // 대기 중인 상담 데이터 계산
  const waitingCount = waitingChats.length

  // 톡 상담 대기중 (categoryType이 'TALK'인 것들)
  const talkWaitingCount = waitingChats.filter(chat => chat.category?.categoryType === 'TALK').length
  // 채널별 대기 수 (channelList 기준)
  const getWaitingCountByChannel = code =>
    waitingChats.filter(chat => chat.moduleChannel?.channelName?.code === code).length

  // 통합된 드롭다운 핸들러 (타입: 'open' | 'close')
  const handleDropdown = (type, event) => {
    if (type === 'close') {
      // close일 때는 anchorRef 체크
      if (event && anchorRef.current && anchorRef.current.contains(event?.target)) {
        return
      }
      setOpen(false)
    } else if (type === 'open') {
      setOpen(prev => !prev)
    }
  }

  const handleMenuSelect = menuType => {
    setSelectedMenu(menuType)
    handleDropdown('close')
  }

  //* MenuItem 공통 스타일 컴포넌트
  const MenuItemWrapper = ({ children, onClick, disabled = false, borderRadius = 0, isTop = false, sx = {} }) => (
    <MenuItem
      onClick={onClick}
      disabled={disabled}
      sx={{
        ...(isTop && {
          borderTopLeftRadius: '6px',
          borderTopRightRadius: '6px',
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0
        }),
        ...(!isTop && {
          borderRadius: borderRadius
        }),
        paddingBlock: 0,
        gap: '5px',
        px: 4,
        py: 2,
        '&:hover': {
          backgroundColor: 'var(--mui-palette-primary-lightOpacity)'
        },
        ...sx
      }}
    >
      {children}
    </MenuItem>
  )

  //* 아이콘 + 텍스트 구조 컴포넌트
  const MenuItemContent = ({ icon, text, isSelected, children }) => (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px', py: 1 }}>
        <i
          className={icon}
          style={{
            fontSize: '18px',
            color: isSelected ? theme.palette.primary.main : theme.palette.text.main
          }}
        />
        <Typography variant='body2Medium' color={isSelected ? 'primary.main' : 'text.main'}>
          {text}
        </Typography>
      </Box>
      {children}
    </>
  )

  //* 채널 항목 렌더링 컴포넌트
  const ChannelItem = ({ label, count }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', py: 1 }}>
      <Typography variant='body2' color={selectedMenu === 'talk' ? 'primary.main' : 'text.main'}>
        {label} (
        <Box component='span' sx={{ color: 'primary.main' }}>
          {count}
        </Box>
        )
      </Typography>
    </Box>
  )

  //* 렌더링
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
          cursor: 'pointer',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            backgroundColor: 'primary.dark'
          },
          '&:active': {
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
          }
        }}
        onClick={() => handleDropdown('open')}
      >
        <i className='tabler-message-dots' style={{ fontSize: '20px', color: theme.palette.primary.contrastText }} />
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
              sx={{ width: '234px' }}
            >
              <ClickAwayListener onClickAway={e => handleDropdown('close', e)}>
                <MenuList
                  sx={{
                    padding: 0,
                    '& .MuiMenuItem-root': {
                      margin: 0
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
                  <MenuItemWrapper onClick={() => handleMenuSelect('all')} isTop>
                    <MenuItemContent
                      icon='tabler-layout-grid'
                      text={`대기 중인 상담 (${waitingCount})`}
                      isSelected={selectedMenu === 'all'}
                    />
                  </MenuItemWrapper>
                  <Divider
                    component='li'
                    sx={{ margin: '0 !important', marginTop: '0 !important', marginBottom: '0 !important' }}
                  />
                  <MenuItemWrapper
                    onClick={() => handleMenuSelect('talk')}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: 0
                    }}
                  >
                    <MenuItemContent
                      icon='tabler-message-circle-2'
                      text={
                        <>
                          톡 상담 대기중 (
                          <Box component='span' sx={{ color: 'primary.main' }}>
                            {talkWaitingCount}
                          </Box>
                          )
                        </>
                      }
                      isSelected={selectedMenu === 'talk'}
                    >
                      <Box
                        sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '5px', py: 1 }}
                      >
                        {channelList.map(({ code, desc }) => (
                          <ChannelItem key={code} label={desc} count={getWaitingCountByChannel(code)} />
                        ))}
                      </Box>
                    </MenuItemContent>
                  </MenuItemWrapper>
                  <Divider
                    component='li'
                    sx={{ margin: '0 !important', marginTop: '0 !important', marginBottom: '0 !important' }}
                  />
                  <MenuItemWrapper
                    onClick={() => handleMenuSelect('mail')}
                    disabled
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: 1
                    }}
                  >
                    <MenuItemContent
                      icon='tabler-mail'
                      text='메일 상담 대기중 (0)'
                      isSelected={selectedMenu === 'mail'}
                    />
                  </MenuItemWrapper>
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
    </>
  )
}

export default WaitingDropdown
