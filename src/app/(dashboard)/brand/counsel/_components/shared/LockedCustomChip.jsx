import Box from '@mui/material/Box'

const LockedCustomChip = ({ color = 'var(--mui-palette-secondary-light)', size = '14px', ...props }) => {
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: color,
        borderRadius: '50px',
        width: '30px',
        height: '22px',
        flexShrink: 0
      }}
      {...props}
    >
      <i className='tabler-lock' style={{ fontSize: size, color: 'white' }} />
    </Box>
  )
}

export default LockedCustomChip
