'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { getByteLength } from '../lib/utils'

/**
 * 설문조사 설정 비즈니스 로직 훅
 */
export const useSurveySetting = () => {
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

  return {
    // 상태
    surveyUse,
    channelType,
    talkAutoSendTime,
    callSendChannel,
    surveyMessage,
    inputCount,
    control,
    // 핸들러
    handleStateChange
  }
}
