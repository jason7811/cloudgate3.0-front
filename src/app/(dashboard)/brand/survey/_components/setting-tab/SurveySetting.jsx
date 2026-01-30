'use client'

import { useState, useEffect, useRef } from 'react'

import { useSearchParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'

/* MUI Components */
import Typography from '@mui/material/Typography'
import RadioGroup from '@mui/material/RadioGroup'
import Radio from '@mui/material/Radio'
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'

/* Custom Components */
import CustomTextField from '@core/components/mui/TextField'
import { BaseCard, BaseCardContent } from '@brand/components'
import { CONTENT_WIDTH } from '@brand/config/sizeConfig'
import RadioBox from '@/components/forms/RadioBox/RadioBox'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import { AlertTwc } from '@/components/dialog/AlertTwc'

/* Utils */
import { getByteLength } from '@/app/(dashboard)/brand/survey/_components/shared/utils'

/* Constants */
import {
  SURVEY_SETTING_TOOLTIP_CONTENTS as TOOLTIP_CONTENTS,
  SURVEY_SETTING_TALK_AUTO_SEND_TIME_CONTENTS as TALK_SEND_TIME_CONTENTS,
  SURVEY_SETTING_CALL_SEND_CHANNEL_CONTENTS as CALL_SEND_CHANNEL_CONTENTS
} from '@/app/(dashboard)/brand/survey/_components/shared/const'

/* API */
import api from '@/api/brandApi'

const SurveySetting = () => {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState({ title: '', message: '' })
  const [surveyUse, setSurveyUse] = useState('unused') // 'used' = 사용, 'unused' = 사용 안 함
  const [channelType, setChannelType] = useState('TALK') // 'TALK' = 톡, 'TALK_CALL' = 톡&콜
  const [talkAutoSendTime, setTalkAutoSendTime] = useState('AGENT_END_COUNSELING')
  const [callSendChannel, setCallSendChannel] = useState('SMS') // 'SMS' = SMS, 'KAKAO_INSTANT_MESSAGE' = 알림톡
  const [saveFieldError, setSaveFieldError] = useState(false)

  const { control, watch, setValue } = useForm({
    defaultValues: {
      surveyMessage: ''
    }
  })

  const surveyMessage = watch('surveyMessage')

  // const inputCount = getByteLength(surveyMessage)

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

  const optionData = useRef({
    isLinkedSms: false,
    hasActiveSurveys: false,
    hasDuplicatedSurveys: false
  })

  const allowSurveySettings = useRef(false)
  const savedUseSurvey = useRef(false)
  const messageTemplateId = useRef(0)
  const useAlternativeMessageOnFail = useRef(false)

  useEffect(() => {
    api
      .surveyManageApi()
      .getSurveySettings({
        brandId: brandId
      })
      .then(response => {
        const data = response.data
        const option = data.surveyCustomOption

        setSurveyUse(option.USE_SURVEY ? 'used' : 'unused')

        // setCallSendChannel(option.SURVEY_NUMBER_SEND_CHANNEL)
        setChannelType('TALK')
        setTalkAutoSendTime(option.SEND_TIMING)
        setValue(
          'surveyMessage',
          option.SURVEY_INCOMING_MSG ? option.SURVEY_INCOMING_MSG : '고객님, 설문조사 참여를 부탁드립니다.'
        )
        savedUseSurvey.current = option.USE_SURVEY
        allowSurveySettings.current = option.ALLOW_SURVEY_SETTINGS
        messageTemplateId.current = option.MESSAGE_TEMPLATE_ID
        useAlternativeMessageOnFail.current = option.USE_ALTERNATIVE_MESSAGE_ON_FAIL
        optionData.current.isLinkedSms = data.isLinkedSms
        optionData.current.hasActiveSurveys = data.hasActiveSurveys
        optionData.current.hasDuplicatedSurveys = data.hasDuplicatedSurveys
      })
  }, [])

  // '{"ALLOW_SURVEY_SETTINGS":true,"USE_SURVEY":true,"SURVEY_NUMBER_SEND_CHANNEL":"KAKAO_INSTANT_MESSAGE","USE_ALTERNATIVE_MESSAGE_ON_FAIL":false,"MESSAGE_TEMPLATE_ID":1888,"SURVEY_INCOMING_MSG":"고객님, 설문조사 참여를 부탁드립니다!","SURVEY_CHANNEL":"TALK_CALL","SEND_TIMING":"AGENT_END_COUNSELING"}'
  const clickSaveButton = () => {
    if (!surveyMessage || !surveyMessage.length) {
      setSaveFieldError(true)

      return
    }

    const regex = /(\u00a9|\ud83c[\ud000-\udfff]|\ud83d[\ud000-\udfff]|\ud83e[\ud000-\udfff])/g
    const removeEmojis = surveyMessage.replace(regex, '')

    if (removeEmojis.length !== surveyMessage.length) {
      setAlertMessage({
        title: '',
        message: '통신사 정책에 따라 Emoji (🙂, 😄, 🎉, 👍, ...)\n형태는 발송이 불가능합니다.',
        useCancel: false
      })
      setAlertOpen(true)

      return
    }

    if (optionData.current.hasActiveSurveys && surveyUse === 'unused') {
      setAlertMessage({
        title: '설문조사 설정',
        message: '진행 중인 설문조사도 중단됩니다.\n계속하시겠습니까?',
        callback: () => {
          api
            .surveyManageApi()
            .saveSurveySettings({
              sendData: {
                brandId: brandId,
                customOption: JSON.stringify({
                  ALLOW_SURVEY_SETTINGS: allowSurveySettings.current,
                  USE_SURVEY: surveyUse === 'used',
                  SURVEY_NUMBER_SEND_CHANNEL: callSendChannel,
                  USE_ALTERNATIVE_MESSAGE_ON_FAIL: useAlternativeMessageOnFail.current,
                  MESSAGE_TEMPLATE_ID: messageTemplateId.current,
                  SURVEY_INCOMING_MSG: surveyMessage,
                  SURVEY_CHANNEL: channelType,
                  SEND_TIMING: talkAutoSendTime
                })
              }
            })
            .then(() => {
              setAlertMessage({ title: '', message: '저장되었습니다.' })
              setAlertOpen(true)
            })
        }
      })
      setAlertOpen(true)
    } else {
      api
        .surveyManageApi()
        .saveSurveySettings({
          sendData: {
            brandId: brandId,
            customOption: JSON.stringify({
              ALLOW_SURVEY_SETTINGS: allowSurveySettings.current,
              USE_SURVEY: surveyUse === 'used',
              SURVEY_NUMBER_SEND_CHANNEL: callSendChannel,
              USE_ALTERNATIVE_MESSAGE_ON_FAIL: useAlternativeMessageOnFail.current,
              MESSAGE_TEMPLATE_ID: messageTemplateId.current,
              SURVEY_INCOMING_MSG: surveyMessage,
              SURVEY_CHANNEL: channelType,
              SEND_TIMING: talkAutoSendTime
            })
          }
        })
        .then(() => {
          setAlertMessage({ title: '', message: '저장되었습니다.' })
          setAlertOpen(true)
        })
    }
  }

  return (
    <Grid container direction='column'>
      <AlertTwc
        title={alertMessage.title}
        message={alertMessage.message}
        isOpen={alertOpen}
        useCancel={alertMessage.useCancel !== undefined ? alertMessage.useCancel : true}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={event => {
          if (event !== 'cancel' && alertMessage.callback) {
            alertMessage.callback()
          } else {
            setAlertOpen(false)
          }
        }}
      />
      <BaseCard>
        <BaseCardContent>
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
            <Grid container spacing={'24px'}>
              <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                <RadioBox value='used' label='사용' control={<Radio />} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                <RadioBox value='unused' label='사용 안 함' control={<Radio />} />
              </Grid>
            </Grid>
          </RadioGroup>
        </BaseCardContent>
      </BaseCard>

      {/* 사용 선택 시 중간 메뉴 카드 */}
      {surveyUse === 'used' && (
        <>
          {/* 사용 채널 */}
          <BaseCard sx={{ mt: 4 }}>
            <BaseCardContent>
              <Typography variant='h6'>사용 채널</Typography>
              <RadioGroup
                name='channel-type-group'
                value={channelType}
                onChange={e => handleStateChange('channelType', e)}
                sx={{ pt: 4, display: 'block' }}
              >
                <Grid container columnSpacing={'24px'}>
                  <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox value='TALK' label='톡' control={<Radio />} />
                  </Grid>
                  {/* <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox value='TALK_CALL' label='톡 & 콜' control={<Radio />} />
                  </Grid> */}
                </Grid>
              </RadioGroup>
            </BaseCardContent>
          </BaseCard>

          {/* 톡 상담 시 자동 전송 시점 선택 카드 */}
          <BaseCard sx={{ mt: 4 }}>
            <BaseCardContent>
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
                      value='AGENT_END_COUNSELING'
                      label='상담사가 상담 종료 시'
                      control={<Radio />}
                      caption={TALK_SEND_TIME_CONTENTS.COUNSELOR_FINISH}
                    />
                  </Grid>
                  <Grid size={6} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='CUSTOMER_END_COUNSELING'
                      label='고객이 상담 종료 시'
                      control={<Radio />}
                      caption={TALK_SEND_TIME_CONTENTS.CUSTOMER_FINISH}
                    />
                  </Grid>
                  <Grid size={6} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='AFTER_GREETING_MESSAGE'
                      label='상담 인사말 이후'
                      control={<Radio />}
                      caption={TALK_SEND_TIME_CONTENTS.AFTER_GREETING}
                    />
                  </Grid>
                  <Grid size={6} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='AFTER_WAITING_MESSAGE'
                      label='상담 대기 메시지 이후'
                      control={<Radio />}
                      caption={TALK_SEND_TIME_CONTENTS.AFTER_WAITING_MESSAGE}
                    />
                  </Grid>
                </Grid>
              </RadioGroup>
            </BaseCardContent>
          </BaseCard>

          {/* 톡&콜 상담 시 콜 상담 발송 채널 설정 */}
          {/* {channelType === 'TALK_CALL' && (
            <BaseCard sx={{ mt: 4 }}>
              <BaseCardContent>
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
                        value='KAKAO_INSTANT_MESSAGE'
                        label='알림톡'
                        control={<Radio />}
                        caption={CALL_SEND_CHANNEL_CONTENTS.ALERT_TALK}
                      />
                    </Grid>
                  </Grid>
                </RadioGroup>
              </BaseCardContent>
            </BaseCard>
          )} */}

          {/* 설문조사 안내 메시지 */}
          <BaseCard sx={{ mt: 4 }}>
            <BaseCardContent>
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

                    // const byteLength = getByteLength(newValue)

                    // // 바이트 길이가 200을 초과하지 않으면 업데이트
                    // if (byteLength <= 200) {
                    //   field.onChange(e)
                    // }

                    if (e.target.value.length > 1000) return
                    field.onChange(e)
                  }

                  // SMS 선택 시 44바이트 초과 여부에 따라 label과 limit 결정
                  // const isSMSMode = channelType === 'TALK_CALL' && callSendChannel === 'SMS'
                  // const shouldUseLMS = isSMSMode && inputCount > 44
                  // const messageLabel = shouldUseLMS ? 'LMS' : isSMSMode ? 'SMS' : 'LMS'
                  // const messageLimit = shouldUseLMS ? 200 : isSMSMode ? 44 : 200
                  const messageLimit = 1000

                  return (
                    <>
                      <CustomTextField
                        {...field}
                        onChange={handleChange}
                        fullWidth
                        multiline
                        maxLength={messageLimit}
                        placeholder='설문조사 안내 메시지를 입력하세요.'
                        error={saveFieldError && (!surveyMessage || !surveyMessage.length)}
                        helperText={
                          saveFieldError && (!surveyMessage || !surveyMessage.length) ? '필수 입력 항목입니다.' : ''
                        }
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
                      <TextCountLabel value={surveyMessage.length} limit={messageLimit} />
                    </>
                  )
                }}
              />
            </BaseCardContent>
          </BaseCard>
        </>
      )}

      {/* 저장 버튼 */}
      <Grid sx={{ mt: '16px', width: CONTENT_WIDTH, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant='contained' color='primary' onClick={clickSaveButton}>
          저장
        </Button>
      </Grid>
    </Grid>
  )
}

export default SurveySetting
