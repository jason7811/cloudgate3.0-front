'use client'

/**
 * UserDropdown
 * - 헤더에 표시되는 사용자 메뉴(아이콘 클릭 시 드롭다운)
 * - 사용자 정보 표시, 프로필 설정/비밀번호 변경/로그아웃 제공
 */

import { useRef, useState } from 'react'

import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'
import Paper from '@mui/material/Paper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import MenuList from '@mui/material/MenuList'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'

import { useSelector } from 'react-redux'

import { useSettings } from '@core/hooks/useSettings'
import { useAuth } from '@/hooks/useAuth'

import dateFormatters from '@/utils/formatters/dateFormatter'
import ProfileInfoDialog from './ProfileInfoDialog'
import ChangePasswordDialog from './ChangePasswordDialog'

const UserDropdown = () => {
  // --- State ---
  const [open, setOpen] = useState(false) // 드롭다운 열림 여부
  const [openProfile, setOpenProfile] = useState(false) // 프로필 설정 다이얼로그
  const [openPassword, setOpenPassword] = useState(false) // 비밀번호 변경 다이얼로그
  const [logoutLoading, setLogoutLoading] = useState(false) // 로그아웃 요청 중 (중복 클릭 방지)

  const anchorRef = useRef(null) // Popper 기준 요소(유저 아이콘)

  // --- Hooks ---
  const { settings } = useSettings()
  const { logout } = useAuth()
  const userInfo = useSelector(state => state.userInfo.info)

  // 가입일자 포맷 (년월일만, yyyy.MM.dd)
  const joinDate = (dateFormatters.dateTimeToObject(userInfo?.createDate)?.date ?? '').replace(/-/g, '.')

  // 드롭다운 열기/닫기 토글
  const handleDropdownToggle = () => setOpen(prev => !prev)

  // 바깥 영역 클릭 시 드롭다운 닫기 (트리거 영역 클릭은 제외)
  const handleDropdownClose = event => {
    if (anchorRef.current?.contains(event?.target)) return
    setOpen(false)
  }

  // 키보드 접근성: Enter/Space로 드롭다운 토글
  const handleTriggerKeyDown = e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleDropdownToggle()
    }
  }

  // 프로필 설정 / 비밀번호 변경 다이얼로그 열기
  const handleClickOpen = type => {
    if (type === 'profile') setOpenProfile(true)
    else if (type === 'password') setOpenPassword(true)
  }

  // 로그아웃: 드롭다운 먼저 닫고 요청 후 userInfo 초기화되므로 빈 값이 보이지 않음
  const handleUserLogout = async () => {
    setOpen(false)
    setLogoutLoading(true)
    try {
      await logout()
    } catch (error) {
      console.error('로그아웃 중 에러 발생:', error)
    } finally {
      setLogoutLoading(false)
    }
  }

  return (
    <>
      {/* 트리거: 사용자 아이콘 (클릭/키보드로 드롭다운 토글) */}
      <img
        ref={anchorRef}
        src='/images/avatars/User.svg'
        alt='사용자 메뉴'
        role='button'
        tabIndex={0}
        aria-haspopup='true'
        aria-expanded={open}
        onClick={handleDropdownToggle}
        onKeyDown={handleTriggerKeyDown}
        style={{ cursor: 'pointer' }}
      />

      {/* 드롭다운 메뉴 */}
      <Popper
        open={open}
        transition
        disablePortal
        placement='bottom-end'
        anchorEl={anchorRef.current}
        className='min-is-[240px] !mbs-3 z-[1]'
        modifiers={[{ name: 'offset', options: { offset: [25, 8] } }]}
      >
        {({ TransitionProps, placement }) => (
          <Fade
            {...TransitionProps}
            style={{
              transformOrigin: placement === 'bottom-end' ? 'right top' : 'left top'
            }}
          >
            <Paper className={settings.skin === 'bordered' ? 'border shadow-none' : 'shadow-lg'}>
              <ClickAwayListener onClickAway={handleDropdownClose}>
                <MenuList>
                  {/* 사용자 정보 영역 */}
                  <div className='flex items-center plb-2 pli-6 gap-2' tabIndex={-1}>
                    <div className='flex items-start flex-col'>
                      <Typography variant='body1Medium' color='text.primary'>
                        {userInfo?.name || '-'}
                      </Typography>
                      <Typography variant='body2' color='text.disabled'>
                        {userInfo?.loginId || '-'}
                      </Typography>
                      <Typography variant='body2' color='text.disabled'>
                        가입일자: {joinDate || '-'}
                      </Typography>
                    </div>
                  </div>

                  <Divider className='mlb-1' />

                  {/* 메뉴 항목 */}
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

                  {/* 로그아웃 버튼 */}
                  <div className='flex items-center plb-2 pli-4'>
                    <Button
                      fullWidth
                      variant='contained'
                      color='error'
                      size='small'
                      disabled={logoutLoading}
                      endIcon={logoutLoading ? null : <i className='tabler-logout' />}
                      onClick={handleUserLogout}
                      sx={{ '& .MuiButton-endIcon': { marginInlineStart: 1.5 } }}
                    >
                      <Typography variant='ButtonSmall' color='text.white'>
                        {logoutLoading ? '로그아웃 중...' : '로그아웃'}
                      </Typography>
                    </Button>
                  </div>

                  {/* 빌드 버전 정보 */}
                  {(process.env.NEXT_PUBLIC_APP_VERSION || process.env.NEXT_PUBLIC_BUILD_ID) && (
                    <div className='pli-4 prb-2'>
                      <Typography variant='caption' color='text.disabled' component='div' align='center'>
                        v{process.env.NEXT_PUBLIC_APP_VERSION || '-'}
                        {process.env.NEXT_PUBLIC_BUILD_ID && ` · ${process.env.NEXT_PUBLIC_BUILD_ID}`}
                      </Typography>
                    </div>
                  )}
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>

      {/* 다이얼로그 */}
      <ProfileInfoDialog isOpen={openProfile} callbackClose={() => setOpenProfile(false)} />
      <ChangePasswordDialog isOpen={openPassword} callbackClose={() => setOpenPassword(false)} />
    </>
  )
}

export default UserDropdown
