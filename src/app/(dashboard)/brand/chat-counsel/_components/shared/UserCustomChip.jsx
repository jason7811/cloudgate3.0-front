import Chip from '@mui/material/Chip'

const UserCustomChip = ({
  label,
  color = 'secondary.light',
  icon = <i className='tabler-user ml-2' style={{ fontSize: '14px', color: 'white' }} />,
  children,
  ...props
}) => {
  return (
    <Chip
      label={label}
      icon={icon}
      size='small'
      sx={{
        backgroundColor: color,
        borderRadius: '50px',
        color: 'text.primary',
        '& .MuiChip-label': {
          color: 'text.white'
        }
      }}
      {...props}
    />
  )
}

export default UserCustomChip
