'use client'

// Third-party Imports
import classnames from 'classnames'

// MUI Imports
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'

// Component Imports
import NavToggle from './NavToggle'
import ModeDropdown from '@/components/_template/layout/shared/ModeDropdown'
import UserDropdown from '@/components/_template/layout/shared/UserDropdown'
import HimartLogo from '@/components/Logo/HimartLogo'

// Util Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'
import NavSearch from '../shared/NavSearch'

const NavbarContent = () => {
  return (
    <div className={classnames(verticalLayoutClasses.navbarContent, 'flex items-center justify-between gap-4 is-full')}>
      <div className='flex items-center gap-4'>
        <HimartLogo />
        <NavSearch />
        <NavToggle />
      </div>
      <div className='flex items-centerpr-2'>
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
