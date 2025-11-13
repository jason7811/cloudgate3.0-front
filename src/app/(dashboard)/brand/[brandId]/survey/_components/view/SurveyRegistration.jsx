import Typography from '@mui/material/Typography'
import { BrandCard, BrandCardContent } from '@/@brand/components'

const SurveyRegistration = () => {
  return (
    <>
      <BrandCard>
        <BrandCardContent>
          <Typography variant='h6'>설문조사 설정</Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 2 }}>
            설문조사 설정 컴포넌트 내용
          </Typography>
        </BrandCardContent>
      </BrandCard>
      <BrandCard>
        <BrandCardContent>
          <Typography variant='h6'>설문조사 설정</Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 2 }}>
            설문조사 설정 컴포넌트 내용
          </Typography>
        </BrandCardContent>
      </BrandCard>
    </>
  )
}

export default SurveyRegistration
