// React Imports
import React from 'react'

// MUI Imports
import Pagination from '@mui/material/Pagination'

const BasePagination = () => {
  return (
    <div className='flex flex-col gap-4'>
      <Pagination
        count={10}
        variant='tonal'
        shape='rounded'
        size='small'
        color='primary'
        showFirstButton
        showLastButton
      />
    </div>
  )
}

export default BasePagination
