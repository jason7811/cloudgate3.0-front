import { AI_FAQ_INFO_BOX_CONTENT } from '@/features/brand/ai-service/lib/constants'
import InfoBox from '@brand/components/InfoBox'
import Grid from '@mui/material/Grid2'
import { aiFaqAssistantData } from '@features/brand/ai-service/lib/mockData'
import { AssistantCard } from './AssistantCard'
import { AddBoxButton } from '@brand/components'
import { NoContentCard } from '@/components/NoContentCard'
import { Button } from '@mui/material'

const AiFaq = () => {
  const handleAddBoxButtonClick = () => {
    console.log('어시스턴트 등록')
  }

  const hasData = aiFaqAssistantData && aiFaqAssistantData.length > 0

  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <InfoBox content={AI_FAQ_INFO_BOX_CONTENT} />
      </Grid>
      <Grid size={12}>
        {hasData ? (
          <Grid container direction='column' sx={{ gap: '8px' }}>
            {aiFaqAssistantData.map(assistant => (
              <AssistantCard key={assistant.id} assistant={assistant} />
            ))}
            <AddBoxButton onClick={handleAddBoxButtonClick} children='어시스턴트 등록' />
          </Grid>
        ) : (
          <NoContentCard message='어시스턴트를 등록해주세요.'>
            <Button
              variant='outlined'
              color='primary'
              onClick={handleAddBoxButtonClick}
              children='어시스턴트 등록'
              sx={{ marginTop: '12px' }}
            />
          </NoContentCard>
        )}
      </Grid>
    </Grid>
  )
}

export default AiFaq
