'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { getByteLength } from '../lib/utils'

/**
 * 설문조사 설정 비즈니스 로직 훅
 */
export const useSurveySetting = () => {
  const [surveyUse, setSurveyUse] = useState('used') // 'used' = 사용, 'unused' = 사용 안 함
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
    handleSurveyUseChange,
    handleChannelTypeChange,
    handleTalkAutoSendTimeChange,
    handleCallSendChannelChange
  }
}
