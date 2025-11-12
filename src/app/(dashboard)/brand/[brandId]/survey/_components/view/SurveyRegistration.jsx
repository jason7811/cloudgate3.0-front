import Typography from '@mui/material/Typography'
import { SurveyCard } from '../SurveyCard'
import SurveyCardContent from '../SurveyCardContent'

const SurveyRegistration = () => {
  return (
    <>
      <SurveyCard>
        <SurveyCardContent>
          <Typography variant='h6'>설문조사 설정</Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 2 }}>
            설문조사 설정 컴포넌트 내용
          </Typography>
        </SurveyCardContent>
      </SurveyCard>
      <SurveyCard>
        <SurveyCardContent>
          <Typography variant='h6'>설문조사 설정</Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 2 }}>
            설문조사 설정 컴포넌트 내용
          </Typography>
        </SurveyCardContent>
      </SurveyCard>
    </>
  )
}

export default SurveyRegistration
