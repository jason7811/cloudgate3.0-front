'use client'

import { useState } from 'react'
import Typography from '@mui/material/Typography'
import { SurveyCard } from '../SurveyCard'
import SurveyCardContent from '../SurveyCardContent'
import RadioGroup from '@mui/material/RadioGroup'
import Radio from '@mui/material/Radio'
import Grid from '@mui/material/Grid2'
import RadioBox from '@components/RadioBox/RadioBox'
import { Button, Box } from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import { Controller, useForm } from 'react-hook-form'
import InfoTooltip from '@/components/InfoTooltip/InfoTooltip'
import {
  SURVEY_SETTING_TOOLTIP_CONTENTS as TOOLTIP_CONTENTS,
  SURVEY_SETTING_TALK_AUTO_SEND_TIME_CONTENTS as TALK_SEND_TIME_CONTENTS
} from '../lib/constants'

import { getByteLength } from '../lib/utils'

const SurveySetting = () => {
  const [surveyUse, setSurveyUse] = useState('used') // 'used' = 사용, 'unused' = 사용 안 함
  const [channelType, setChannelType] = useState('talk') // 'talk' = 톡, 'talkAndCall' = 톡&콜
  const [talkAutoSendTime, setTalkAutoSendTime] = useState('counselorFinish')
  const [callSendChannel, setCallSendChannel] = useState('SMS') // 'SMS' = SMS, 'alarmTalk' = 알림톡

  const handleSurveyUseChange = event => {
    setSurveyUse(event.target.value)
  }
  const handleChannelTypeChange = event => {
    setChannelType(event.target.value)
  }
  const handleTalkAutoSendTimeChange = event => {
    setTalkAutoSendTime(event.target.value)
  }
  const handleCallSendChannelChange = event => {
    setCallSendChannel(event.target.value)
  }
  const { control, watch } = useForm({
    defaultValues: {
      surveyMessage: ''
    }
  })

  const surveyMessage = watch('surveyMessage')

  const inputCount = getByteLength(surveyMessage)

  return (
    <Grid container direction='column'>
      <SurveyCard>
        <SurveyCardContent>
          <Typography variant='h6' sx={{ display: 'flex', alignItems: 'center' }}>
            설문조사 사용
            <Grid size='auto' sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
              <InfoTooltip title={TOOLTIP_CONTENTS.SURVEY_USE} />
            </Grid>
          </Typography>
          <RadioGroup
            name='use-radio-group'
            value={surveyUse}
            onChange={handleSurveyUseChange}
            sx={{ pt: 4, display: 'block' }}
          >
            <Grid container columnSpacing={'24px'}>
              <Grid size={{ xs: 12, md: 6 }}>
                <RadioBox value='used' label='사용' control={<Radio />} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <RadioBox value='unused' label='사용 안 함' control={<Radio />} />
              </Grid>
            </Grid>
          </RadioGroup>
        </SurveyCardContent>
      </SurveyCard>
      {/* 사용 선택 시 중간 메뉴 카드 */}
      {surveyUse === 'used' && (
        <>
          {/* 사용 채널 */}
          <SurveyCard sx={{ mt: 4 }}>
            <SurveyCardContent>
              <Typography variant='h6'>사용 채널</Typography>
              <RadioGroup
                name='channel-type-group'
                value={channelType}
                onChange={handleChannelTypeChange}
                sx={{ pt: 4, display: 'block' }}
              >
                <Grid container columnSpacing={'24px'}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <RadioBox value='talk' label='톡' control={<Radio />} />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <RadioBox value='talkAndCall' label='톡 & 콜' control={<Radio />} />
                  </Grid>
                </Grid>
              </RadioGroup>
            </SurveyCardContent>
          </SurveyCard>

          {/* 톡 상담 시 자동 전송 시점 선택 카드 */}
          <SurveyCard sx={{ mt: 4 }}>
            <SurveyCardContent>
              <Typography variant='h6' sx={{ display: 'flex', alignItems: 'center' }}>
                톡 상담 시 자동 전송 시점
                <Grid size='auto' sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
                  <InfoTooltip title={TOOLTIP_CONTENTS.TALK_AUTO_SEND_TIME} />
                </Grid>
              </Typography>
              <RadioGroup
                name='channel-type-group'
                value={talkAutoSendTime}
                onChange={handleTalkAutoSendTimeChange}
                sx={{ pt: 4, display: 'block' }}
              >
                <Grid container spacing={'20px'}>
                  <Grid size={6}>
                    <RadioBox value='counselorFinish' label='상담사가 상담 종료 시' control={<Radio />} />
                    <Typography
                      variant='caption'
                      color='extra.subtitle'
                      component='span'
                      sx={{ mt: '10px', display: 'block' }}
                    >
                      {TALK_SEND_TIME_CONTENTS.COUNSELOR_FINISH}
                    </Typography>
                  </Grid>
                  <Grid size={6}>
                    <RadioBox value='customerFinish' label='고객이 상담 종료 시' control={<Radio />} />
                    <Typography
                      variant='caption'
                      color='extra.subtitle'
                      component='span'
                      sx={{ mt: '10px', display: 'block' }}
                    >
                      {TALK_SEND_TIME_CONTENTS.CUSTOMER_FINISH}
                    </Typography>
                  </Grid>
                  <Grid size={6}>
                    <RadioBox value='afterGreeting' label='상담 인사말 이후' control={<Radio />} />
                    <Typography
                      variant='caption'
                      color='extra.subtitle'
                      component='span'
                      sx={{ mt: '10px', display: 'block' }}
                    >
                      {TALK_SEND_TIME_CONTENTS.AFTER_GREETING}
                    </Typography>
                  </Grid>
                  <Grid size={6}>
                    <RadioBox value='afterWaitingMessage' label='상담 대기 메시지 이후' control={<Radio />} />
                    <Typography
                      variant='caption'
                      color='extra.subtitle'
                      component='span'
                      sx={{ mt: '10px', display: 'block' }}
                    >
                      {TALK_SEND_TIME_CONTENTS.AFTER_WAITING_MESSAGE}
                    </Typography>
                  </Grid>
                </Grid>
              </RadioGroup>
            </SurveyCardContent>
          </SurveyCard>

          {/* 톡&콜 상담 시 콜 상담 발송 채널 설정 */}
          {channelType === 'talkAndCall' && (
            <SurveyCard sx={{ mt: 4 }}>
              <SurveyCardContent>
                <Typography variant='h6' sx={{ display: 'flex', alignItems: 'center' }}>
                  콜 상담 발송 채널
                  <Grid size='auto' sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
                    <InfoTooltip title={TOOLTIP_CONTENTS.CALL_SEND_CHANNEL} />
                  </Grid>
                </Typography>
                <RadioGroup
                  name='channel-type-group'
                  value={callSendChannel}
                  onChange={handleCallSendChannelChange}
                  sx={{ pt: 4, display: 'block' }}
                >
                  <Grid container spacing={'20px'}>
                    <Grid size={6}>
                      <RadioBox value='SMS' label='SMS' control={<Radio />} />
                    </Grid>
                    <Grid size={6}>
                      <RadioBox value='alarmTalk' label='알림톡' control={<Radio />} />
                    </Grid>
                  </Grid>
                </RadioGroup>
              </SurveyCardContent>
            </SurveyCard>
          )}

          {/* 설문조사 안내 메시지 */}
          <SurveyCard sx={{ mt: 4 }}>
            <SurveyCardContent>
              <Typography variant='h6' sx={{ display: 'flex', alignItems: 'center' }}>
                설문조사 안내 메시지
                <Grid size='auto' sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
                  <InfoTooltip title={TOOLTIP_CONTENTS.NOTICE_MESSAGE} />
                </Grid>
              </Typography>
              <Controller
                name='surveyMessage'
                control={control}
                render={({ field }) => {
                  const handleChange = e => {
                    const newValue = e.target.value
                    const byteLength = getByteLength(newValue)

                    // 바이트 길이가 200을 초과하지 않으면 업데이트
                    if (byteLength <= 200) {
                      field.onChange(e)
                    }
                  }

                  return (
                    <>
                      <CustomTextField
                        {...field}
                        onChange={handleChange}
                        fullWidth
                        multiline
                        placeholder='설문조사 안내 메시지를 입력하세요.'
                        required
                        value={field.value || ''}
                        sx={{
                          mt: 4,
                          '& .MuiInputBase-root': {
                            height: '105px',
                            '& textarea': {
                              height: '95px !important',
                              overflow: 'auto !important'
                            }
                          }
                        }}
                      />
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                        <Typography variant='caption' color='text.disabled' component='span'>
                          LMS (
                        </Typography>
                        <Typography variant='caption' component='span' sx={{ color: 'primary.main' }}>
                          {inputCount}
                        </Typography>
                        <Typography variant='caption' color='text.disabled' component='span'>
                          /200) byte
                        </Typography>
                      </Box>
                    </>
                  )
                }}
              />
            </SurveyCardContent>
          </SurveyCard>
        </>
      )}

      {/* 저장 버튼 */}
      <Grid size='auto' sx={{ ml: 'auto', mt: '16px' }}>
        <Button variant='contained' color='primary'>
          저장
        </Button>
      </Grid>
    </Grid>
  )
}

export default SurveySetting
