'use client'

// Third-party Imports
import { useState, useEffect, useRef } from 'react'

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

import { useSelector, useDispatch } from 'react-redux'
import workplaceApi from '@/api/api'
import { setUserStatus, normalizeStatus } from '@/store/userInfoSlice'

const NavbarContent = () => {
  const dispatch = useDispatch()
  const [openAddNewBrand, setOpenAddNewBrand] = useState(false)
  const statusLoadedRef = useRef(false)
  // Redux 구독 → 값 변경 시 실시간 반영
  const statusFromRedux = useSelector(state => state.userInfo?.info?.status)

  // 네비바 마운트 시 connection status(workingStatus) 한 번 로드 후 Redux에 세팅
  // Redux에는 항상 { code, desc } 형식으로 저장 (ConnectionStatus, LeftMenuHeader와 동일)
  useEffect(() => {
    if (statusLoadedRef.current) return
    statusLoadedRef.current = true
    workplaceApi
      .getWorkplaceInfo()
      .getAgentStatusInfo()
      .then(res => {
        const next = normalizeStatus(res?.data?.myWorkingStatus)
        if (next) dispatch(setUserStatus(next))
      })
      .catch(() => {})
  }, [dispatch])

  return (
    <div className={classnames(verticalLayoutClasses.navbarContent, 'flex items-center justify-between gap-4 is-full')}>
      <div className='flex items-center gap-4'>
        <NavToggle />
        <HimartLogo />
        <NavSearch />
      </div>
      <div className='flex items-center pr-2'>
        <ConnectionStatus status={statusFromRedux} />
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
