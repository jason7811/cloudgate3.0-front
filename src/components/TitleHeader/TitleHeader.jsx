import { Typography } from '@mui/material'

const TitleHeader = ({ title }) => {
  return (
    <>
      <Typography>{title}</Typography>
      <i className='tabler-info-circle' />
    </>
  )
}

export default TitleHeader
