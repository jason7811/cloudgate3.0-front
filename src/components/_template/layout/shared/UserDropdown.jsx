'use client'

// React Imports
import { useRef, useState } from 'react'

// Next Imports
import { useRouter } from 'next/navigation'

// MUI Imports
import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'
import Paper from '@mui/material/Paper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import MenuList from '@mui/material/MenuList'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'

// Redux Imports
import { useSelector } from 'react-redux'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'
import { useAuth } from '@/hooks/useAuth'

// Utils Imports
import dateFormatters from '@/utils/formatters/dateFormatter'
import ProfileInfoDialog from './ProfileInfoDialog'
import ChangePasswordDialog from './ChangePasswordDialog'

// Styled component for badge content

const UserDropdown = () => {
  // States
  const [open, setOpen] = useState(false)
  const [openProfile, setOpenProfile] = useState(false)
  const [openPassword, setOpenPassword] = useState(false)

  // Refs
  const anchorRef = useRef(null)

  // Hooks
  const router = useRouter()
  const { settings } = useSettings()
  const { logout } = useAuth()
  const userInfo = useSelector(state => state.userInfo.info)

  // 날짜 포맷팅 함수 (YYYY.MM.DD)
  const formatDate = dateFormatters.dateConvertToList(userInfo?.modifyDate)

  const handleDropdownOpen = () => {
    !open ? setOpen(true) : setOpen(false)
  }

  const handleDropdownClose = (event, url) => {
    if (url) {
      router.push(url)
    }

    if (anchorRef.current && anchorRef.current.contains(event?.target)) {
      return
    }

    setOpen(false)
  }

  const handleClickOpen = type => {
    if (type === 'profile') {
      setOpenProfile(true)
    } else if (type === 'password') {
      setOpenPassword(true)
    }
  }

  const handleUserLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('로그아웃 중 에러 발생:', error)
    }
  }

  return (
    <>
      <img
        ref={anchorRef}
        src='/images/avatars/User.svg'
        alt='user icon'
        onClick={handleDropdownOpen}
        style={{ cursor: 'pointer' }}
      />
      <Popper
        open={open}
        transition
        disablePortal
        placement='bottom-end'
        anchorEl={anchorRef.current}
        className='min-is-[240px] !mbs-3 z-[1]'
        modifiers={[
          {
            name: 'offset',
            options: {
              offset: [25, 8]
            }
          }
        ]}
      >
        {({ TransitionProps, placement }) => (
          <Fade
            {...TransitionProps}
            style={{
              transformOrigin: placement === 'bottom-end' ? 'right top' : 'left top'
            }}
          >
            <Paper className={settings.skin === 'bordered' ? 'border shadow-none' : 'shadow-lg'}>
              <ClickAwayListener onClickAway={e => handleDropdownClose(e)}>
                <MenuList>
                  <div className='flex items-center plb-2 pli-6 gap-2' tabIndex={-1}>
                    <div className='flex items-start flex-col'>
                      <Typography className='body1' color='text.primary' sx={{ fontWeight: 500 }}>
                        {userInfo?.name || '홍길동'}
                      </Typography>
                      <Typography variant='body2' color='text.disabled'>
                        {userInfo?.loginId || 'idididid'}
                      </Typography>
                      <Typography variant='body2' color='text.disabled'>
                        가입일자: {formatDate || '2020.20.20'}
                      </Typography>
                    </div>
                  </div>
                  <Divider className='mlb-1' />
                  <MenuItem className='mli-2 gap-3' onClick={() => handleClickOpen('profile')}>
                    <i className='tabler-user' />
                    <Typography variant='body1' color='text.primary'>
                      프로필 설정
                    </Typography>
                  </MenuItem>
                  <MenuItem className='mli-2 gap-3' onClick={() => handleClickOpen('password')}>
                    <i className='tabler-settings' />
                    <Typography variant='body1' color='text.primary'>
                      비밀번호 변경
                    </Typography>
                  </MenuItem>

                  <div className='flex items-center plb-2 pli-4'>
                    <Button
                      fullWidth
                      variant='contained'
                      color='error'
                      size='small'
                      endIcon={<i className='tabler-logout' />}
                      onClick={handleUserLogout}
                      sx={{ '& .MuiButton-endIcon': { marginInlineStart: 1.5 } }}
                    >
                      <Typography variant='ButtonSmall' color='text.white'>
                        로그아웃
                      </Typography>
                    </Button>
                  </div>
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
      <ProfileInfoDialog isOpen={openProfile} callbackClose={() => setOpenProfile(false)} />
      <ChangePasswordDialog isOpen={openPassword} callbackClose={() => setOpenPassword(false)} />
    </>
  )
}

export default UserDropdown
