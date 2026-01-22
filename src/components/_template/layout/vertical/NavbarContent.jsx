'use client'

// Third-party Imports
import { useState } from 'react'

import classnames from 'classnames'

// MUI Imports
import IconButton from '@mui/material/IconButton'

// Component Imports
import NavToggle from './NavToggle'
import ModeDropdown from '../shared/ModeDropdown'
import UserDropdown from '../shared/UserDropdown'
import HimartLogo from '@/components/utils/Logo/HimartLogo'

// Util Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'
import NavSearch from '../shared/NavSearch'
import ConnectionStatus from '../shared/ConnectionStatus'
import AddNewBrandDialog from '../shared/AddNewBrandDialog'

const NavbarContent = () => {
  const [openAddNewBrand, setOpenAddNewBrand] = useState(false)

  return (
    <div className={classnames(verticalLayoutClasses.navbarContent, 'flex items-center justify-between gap-4 is-full')}>
      <div className='flex items-center gap-4'>
        <NavToggle />
        <HimartLogo />
        <NavSearch />
      </div>
      <div className='flex items-center pr-2'>
        <ConnectionStatus className='mr-6' />
        <ModeDropdown />
        <IconButton className='text-textPrimary'>
          <i className='tabler-messages' />
        </IconButton>
        <IconButton className='text-textPrimary'>
          <i className='tabler-sticker-2' />
        </IconButton>
        <IconButton className='text-textPrimary'>
          <i className='tabler-layout-grid-add' onClick={() => setOpenAddNewBrand(true)} />
        </IconButton>
        <UserDropdown />
      </div>
      <AddNewBrandDialog isOpen={openAddNewBrand} callbackClose={() => setOpenAddNewBrand(false)} />
    </div>
  )
}

export default NavbarContent
