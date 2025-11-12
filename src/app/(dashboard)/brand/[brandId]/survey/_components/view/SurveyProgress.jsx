import Typography from '@mui/material/Typography'
import { SurveyCard } from '../SurveyCard'
import SurveyCardContent from '../SurveyCardContent'

const SurveyProgress = () => {
  return (
    <>
      <SurveyCard>
        <SurveyCardContent>
          <Typography variant='h6'>설문조사 진행 상태</Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 2 }}>
            설문조사 진행 상태 컴포넌트 내용
          </Typography>
        </SurveyCardContent>
      </SurveyCard>
    </>
  )
}

export default SurveyProgress
