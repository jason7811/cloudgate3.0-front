'use client'

// Third-party Imports
import classnames from 'classnames'
import { useRouter } from 'next/navigation'

// MUI Imports
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'

// Component Imports
import NavToggle from './NavToggle'
import ModeDropdown from '../shared/ModeDropdown'
import UserDropdown from '../shared/UserDropdown'
import HimartLogo from '@/components/Logo/HimartLogo'
import { useAuth } from '@/app/_provider/container/useAuth'

// Util Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'
import NavSearch from '../shared/NavSearch'
import { Button, Typography } from '@mui/material'

const NavbarContent = () => {
  const { logout } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }
  return (
    <div className={classnames(verticalLayoutClasses.navbarContent, 'flex items-center justify-between gap-4 is-full')}>
      <div className='flex items-center gap-4'>
        <HimartLogo />
        <NavSearch />
        <NavToggle />
      </div>
      <div className='flex items-center pr-2'>
        <Button onClick={handleLogout}>
          <Typography>로그아웃!!!</Typography>
        </Button>
        <ModeDropdown />
        <Tooltip title='Messages'>
          <IconButton className='text-textPrimary'>
            <i className='tabler-messages' />
          </IconButton>
        </Tooltip>
        <Tooltip title='Notifications'>
          <IconButton className='text-textPrimary'>
            <i className='tabler-sticker-2' />
          </IconButton>
        </Tooltip>
        <Tooltip title='Quick Actions'>
          <IconButton className='text-textPrimary'>
            <i className='tabler-layout-grid-add' />
          </IconButton>
        </Tooltip>
        <UserDropdown />
      </div>
    </div>
  )
}

export default NavbarContent
