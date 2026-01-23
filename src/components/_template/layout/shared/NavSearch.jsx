import React from 'react'

import { IconButton } from '@mui/material'

const NavSearch = () => {
  return (
    <div className='flex items-center gap-2 cursor-pointer'>
      <IconButton className='text-textPrimary'>
        <i className='tabler-search text-2xl' />
      </IconButton>
      <div className='whitespace-nowrap select-none text-textDisabled'>검색</div>
    </div>
  )
}

export default NavSearch
