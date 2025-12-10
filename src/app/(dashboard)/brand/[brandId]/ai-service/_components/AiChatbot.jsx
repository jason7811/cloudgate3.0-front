'use client'

import { useState } from 'react'
/* MUI Imports */
import Grid from '@mui/material/Grid2'
import { RadioGroup, Radio } from '@mui/material'
import Typography from '@mui/material/Typography'

/* Custom Components Imports */
import BaseTitleCard from '@brand/components/BaseTitleCard'
import RadioBox from '@components/RadioBox/RadioBox'
import { ScheduleItemForm, AddScheduleBtn, useScheduleForm } from '@components/ScheduleForm'
import InfoBox from '@/@brand/components/InfoBox'
import { AI_CHATBOT_INFO_BOX_CONTENT } from '@features/brand/ai-service/lib/constants'

const AiChatbot = () => {
  const [aiChatbotUse, setAiChatbotUse] = useState('all') // 'all' = 항시 사용, 'custom' = 사용 시간 설정

  // 스케줄 관리 훅 사용
  const {
    schedules,
    canAddSchedule,
    handleAddSchedule,
    handleDeleteSchedule,
    handleScheduleDaysChange,
    handleTimeChange,
    handle24HoursToggle,
    handleTimeMenuToggle
  } = useScheduleForm()

  const handleSave = () => {
    console.log('저장', schedules)
  }

  return (
    <Grid container rowSpacing={6}>
      <InfoBox>
        <Typography variant='body2' sx={{ whiteSpace: 'pre-line' }}>
          {AI_CHATBOT_INFO_BOX_CONTENT}
        </Typography>
      </InfoBox>
      <Grid size={12}>
        <BaseTitleCard
          title='AI 챗봇 사용 시간 설정'
          subtitle='AI 챗봇 사용 시간을 설정합니다.'
          showSaveButton={true}
          onSave={handleSave}
        >
          {/* 버튼은 항상 표시 */}
          <AddScheduleBtn onClick={handleAddSchedule} disabled={!canAddSchedule || aiChatbotUse === 'all'} />

          <Grid size={12}>
            <RadioGroup
              name='ai-chatbot-use-time-group'
              value={aiChatbotUse}
              onChange={e => setAiChatbotUse(e.target.value)}
              sx={{ display: 'block' }}
            >
              <Grid container columnSpacing={'24px'}>
                <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                  <RadioBox
                    value='all'
                    label='항시 사용'
                    caption='AI 챗봇을 365일 24시간 항상 사용합니다.'
                    control={<Radio />}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                  <RadioBox
                    value='custom'
                    label='사용 시간 설정'
                    caption='AI 챗봇을 설정한 시간에만 사용합니다.'
                    control={<Radio />}
                  />
                </Grid>
              </Grid>
            </RadioGroup>
          </Grid>

          {/* 스케줄 아이템 폼은 조건부로 표시 */}
          {aiChatbotUse === 'custom' &&
            schedules.map((schedule, index) => {
              // 현재 스케줄을 제외한 다른 스케줄들에서 사용된 요일들
              const otherSchedulesUsedDays = schedules
                .filter(s => s.id !== schedule.id)
                .flatMap(s => (s.days ? s.days.split(',').filter(d => d) : []))

              return (
                <ScheduleItemForm
                  key={schedule.id}
                  schedule={schedule}
                  index={index}
                  otherSchedulesUsedDays={otherSchedulesUsedDays}
                  onDaysChange={handleScheduleDaysChange}
                  onTimeChange={handleTimeChange}
                  on24HoursToggle={handle24HoursToggle}
                  onTimeMenuToggle={handleTimeMenuToggle}
                  onDelete={handleDeleteSchedule}
                  canDelete={schedules.length > 1}
                />
              )
            })}
        </BaseTitleCard>
      </Grid>
    </Grid>
  )
}

export default AiChatbot
