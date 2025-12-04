'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'

/**
 * 설문조사 질문 항목 비즈니스 로직 훅
 */
export const useSurveyItems = () => {
  // 설문조사 유형 (single: 객관식 단일, multiple: 객관식 복수, subjective: 주관식)
  const [surveyType, setSurveyType] = useState('single')
  // 답변 필수 여부
  const [replyRequired, setReplyRequired] = useState('')
  // 객관식 답변 항목 목록
  const [answerItems, setAnswerItems] = useState([{ id: 1, value: '', checked: false }])

  // react-hook-form 컨트롤러
  const { control } = useForm({
    defaultValues: {
      question: '',
      subjectiveAnswer: ''
    }
  })

  // 설문조사 유형 변경 핸들러
  const handleSurveyTypeChange = newType => {
    setSurveyType(newType)
    // 유형 변경 시 답변 항목 초기화
    setAnswerItems([{ id: 1, value: '', checked: false }])
  }

  // 객관식 답변 추가 핸들러
  const handleAddAnswer = () => {
    setAnswerItems(prev => {
      const newId = Math.max(...prev.map(item => item.id), 0) + 1
      return [...prev, { id: newId, value: '', checked: false }]
    })
  }

  return {
    // 상태
    surveyType,
    replyRequired,
    answerItems,
    control,
    // 핸들러
    setSurveyType: handleSurveyTypeChange,
    setReplyRequired,
    setAnswerItems,
    handleAddAnswer
  }
}
