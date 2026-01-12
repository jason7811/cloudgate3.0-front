'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

/* MUI Components */
import Typography from '@mui/material/Typography'
import RadioGroup from '@mui/material/RadioGroup'
import Radio from '@mui/material/Radio'
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'

/* Custom Components */
import CustomTextField from '@core/components/mui/TextField'
import { BrandCard, BrandCardContent } from '@brand/components'
import { CONTENT_WIDTH } from '@brand/config/sizeConfig'
import RadioBox from '@/components/forms/RadioBox/RadioBox'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'

/* Utils */
import { getByteLength } from '@/app/(dashboard)/brand/[brandId]/survey/_components/shared/utils'

/* Constants */
import {
  SURVEY_SETTING_TOOLTIP_CONTENTS as TOOLTIP_CONTENTS,
  SURVEY_SETTING_TALK_AUTO_SEND_TIME_CONTENTS as TALK_SEND_TIME_CONTENTS,
  SURVEY_SETTING_CALL_SEND_CHANNEL_CONTENTS as CALL_SEND_CHANNEL_CONTENTS
} from '@/app/(dashboard)/brand/[brandId]/survey/_components/shared/constants'

const SurveySetting = () => {
  const [surveyUse, setSurveyUse] = useState('unused') // 'used' = 사용, 'unused' = 사용 안 함
  const [channelType, setChannelType] = useState('talk') // 'talk' = 톡, 'talkAndCall' = 톡&콜
  const [talkAutoSendTime, setTalkAutoSendTime] = useState('counselorFinish')
  const [callSendChannel, setCallSendChannel] = useState('SMS') // 'SMS' = SMS, 'alarmTalk' = 알림톡

  const { control, watch } = useForm({
    defaultValues: {
      surveyMessage: ''
    }
  })

  const surveyMessage = watch('surveyMessage')
  const inputCount = getByteLength(surveyMessage)

  // 상태 변경 핸들러 통합
  const handleStateChange = (field, event) => {
    const value = event.target.value
    switch (field) {
      case 'surveyUse':
        setSurveyUse(value)
        break
      case 'channelType':
        setChannelType(value)
        break
      case 'talkAutoSendTime':
        setTalkAutoSendTime(value)
        break
      case 'callSendChannel':
        setCallSendChannel(value)
        break
      default:
        break
    }
  }

  return (
    <Grid container direction='column'>
      <BrandCard>
        <BrandCardContent>
          <Typography variant='h6' sx={{ display: 'flex', alignItems: 'center' }}>
            설문조사 사용
            <Grid size='auto' sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
              <InfoTooltip content={TOOLTIP_CONTENTS.SURVEY_USE} />
            </Grid>
          </Typography>
          <RadioGroup
            name='use-radio-group'
            value={surveyUse}
            onChange={e => handleStateChange('surveyUse', e)}
            sx={{ pt: 4, display: 'block' }}
          >
            <Grid container columnSpacing={'24px'}>
              <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                <RadioBox value='used' label='사용' control={<Radio />} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                <RadioBox value='unused' label='사용 안 함' control={<Radio />} />
              </Grid>
            </Grid>
          </RadioGroup>
        </BrandCardContent>
      </BrandCard>

      {/* 사용 선택 시 중간 메뉴 카드 */}
      {surveyUse === 'used' && (
        <>
          {/* 사용 채널 */}
          <BrandCard sx={{ mt: 4 }}>
            <BrandCardContent>
              <Typography variant='h6'>사용 채널</Typography>
              <RadioGroup
                name='channel-type-group'
                value={channelType}
                onChange={e => handleStateChange('channelType', e)}
                sx={{ pt: 4, display: 'block' }}
              >
                <Grid container columnSpacing={'24px'}>
                  <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox value='talk' label='톡' control={<Radio />} />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox value='talkAndCall' label='톡 & 콜' control={<Radio />} />
                  </Grid>
                </Grid>
              </RadioGroup>
            </BrandCardContent>
          </BrandCard>

          {/* 톡 상담 시 자동 전송 시점 선택 카드 */}
          <BrandCard sx={{ mt: 4 }}>
            <BrandCardContent>
              <Typography variant='h6' sx={{ display: 'flex', alignItems: 'center' }}>
                톡 상담 시 자동 전송 시점
                <Grid size='auto' sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
                  <InfoTooltip content={TOOLTIP_CONTENTS.TALK_AUTO_SEND_TIME} />
                </Grid>
              </Typography>
              <RadioGroup
                name='channel-type-group'
                value={talkAutoSendTime}
                onChange={e => handleStateChange('talkAutoSendTime', e)}
                sx={{ pt: 4, display: 'block' }}
              >
                <Grid container spacing={'20px'}>
                  <Grid size={6} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='counselorFinish'
                      label='상담사가 상담 종료 시'
                      control={<Radio />}
                      caption={TALK_SEND_TIME_CONTENTS.COUNSELOR_FINISH}
                    />
                  </Grid>
                  <Grid size={6} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='customerFinish'
                      label='고객이 상담 종료 시'
                      control={<Radio />}
                      caption={TALK_SEND_TIME_CONTENTS.CUSTOMER_FINISH}
                    />
                  </Grid>
                  <Grid size={6} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='afterGreeting'
                      label='상담 인사말 이후'
                      control={<Radio />}
                      caption={TALK_SEND_TIME_CONTENTS.AFTER_GREETING}
                    />
                  </Grid>
                  <Grid size={6} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='afterWaitingMessage'
                      label='상담 대기 메시지 이후'
                      control={<Radio />}
                      caption={TALK_SEND_TIME_CONTENTS.AFTER_WAITING_MESSAGE}
                    />
                  </Grid>
                </Grid>
              </RadioGroup>
            </BrandCardContent>
          </BrandCard>

          {/* 톡&콜 상담 시 콜 상담 발송 채널 설정 */}
          {channelType === 'talkAndCall' && (
            <BrandCard sx={{ mt: 4 }}>
              <BrandCardContent>
                <Typography variant='h6' sx={{ display: 'flex', alignItems: 'center' }}>
                  콜 상담 발송 채널
                  <Grid size='auto' sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
                    <InfoTooltip content={TOOLTIP_CONTENTS.CALL_SEND_CHANNEL} />
                  </Grid>
                </Typography>
                <RadioGroup
                  name='channel-type-group'
                  value={callSendChannel}
                  onChange={e => handleStateChange('callSendChannel', e)}
                  sx={{ pt: 4, display: 'block' }}
                >
                  <Grid container spacing={'20px'}>
                    <Grid size={6} sx={{ display: 'flex', flexDirection: 'column' }}>
                      <RadioBox value='SMS' label='SMS' control={<Radio />} caption={CALL_SEND_CHANNEL_CONTENTS.SMS} />
                    </Grid>
                    <Grid size={6} sx={{ display: 'flex', flexDirection: 'column' }}>
                      <RadioBox
                        value='alarmTalk'
                        label='알림톡'
                        control={<Radio />}
                        caption={CALL_SEND_CHANNEL_CONTENTS.ALERT_TALK}
                      />
                    </Grid>
                  </Grid>
                </RadioGroup>
              </BrandCardContent>
            </BrandCard>
          )}

          {/* 설문조사 안내 메시지 */}
          <BrandCard sx={{ mt: 4 }}>
            <BrandCardContent>
              <Typography variant='h6' sx={{ display: 'flex', alignItems: 'center' }}>
                설문조사 안내 메시지{' '}
                <Typography component='span' color='error.main' ml={0.5}>
                  *
                </Typography>
                <Grid size='auto' sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
                  <InfoTooltip content={TOOLTIP_CONTENTS.NOTICE_MESSAGE} />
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

                  // SMS 선택 시 44바이트 초과 여부에 따라 label과 limit 결정
                  const isSMSMode = channelType === 'talkAndCall' && callSendChannel === 'SMS'
                  const shouldUseLMS = isSMSMode && inputCount > 44
                  const messageLabel = shouldUseLMS ? 'LMS' : isSMSMode ? 'SMS' : 'LMS'
                  const messageLimit = shouldUseLMS ? 200 : isSMSMode ? 44 : 200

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
                      <TextCountLabel label={messageLabel} value={inputCount} limit={messageLimit} unit='byte' />
                    </>
                  )
                }}
              />
            </BrandCardContent>
          </BrandCard>
        </>
      )}

      {/* 저장 버튼 */}
      <Grid sx={{ mt: '16px', width: CONTENT_WIDTH, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant='contained' color='primary'>
          저장
        </Button>
      </Grid>
    </Grid>
  )
}

export default SurveySetting
