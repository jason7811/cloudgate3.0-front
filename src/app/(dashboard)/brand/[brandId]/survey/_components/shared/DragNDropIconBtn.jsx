import { Box } from '@mui/material'

export const DragNDropIconBtn = () => {
  return (
    <Box
      component='i'
      className='tabler-menu-2 drag-handle'
      sx={{
        color: 'var(--mui-palette-secondary-main) !important',
        cursor: 'grab',
        fontSize: '22px !important',
        width: '22px !important',
        height: '22px !important',
        display: 'inline-block',
        lineHeight: 1
      }}
    />
  )
}

