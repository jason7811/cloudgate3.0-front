// ** MUI Imports
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'


//* 데이터 학습/워크플레이스 관리/회원 관리 페이지 헤더
const PageHeader = props => {
  // ** Props
  const { title, subtitle } = props

  return (
    <Grid item xs={12}>
      <Typography variant='h4' color='text.secondary'>
        {title}
      </Typography>
      <Typography color='text.secondary'>
        {subtitle}
      </Typography>
    </Grid>
  )
}


export default PageHeader
