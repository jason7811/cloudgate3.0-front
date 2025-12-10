import { AI_FAQ_INFO_BOX_CONTENT } from '@/features/brand/ai-service/lib/constants'
import InfoBox from '@brand/components/InfoBox'
import Grid from '@mui/material/Grid2'
import { aiFaqAssistantData } from '@features/brand/ai-service/lib/mockData'
import { AssistantCard } from './AssistantCard'

const AiFaq = () => {
  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <InfoBox content={AI_FAQ_INFO_BOX_CONTENT} />
      </Grid>
      <Grid size={12}>
        <Grid container direction='column' sx={{ gap: '8px' }}>
          {aiFaqAssistantData.map(assistant => (
            <AssistantCard key={assistant.id} assistant={assistant} />
          ))}
        </Grid>
      </Grid>
    </Grid>
  )
}

export default AiFaq
