'use client'

/**
 * 설문조사 질문 항목 컴포넌트
 * 질문 유형 선택, 질문 입력, 답변 입력, 액션 버튼을 포함하는 메인 컴포넌트
 */
import { useState } from 'react'
import { BrandCard, BrandCardContent } from '@/@brand/components'
import Box from '@mui/material/Box'
import { Controller, useForm } from 'react-hook-form'
import QuestionTypeSelector from './question-items/QuestionTypeSelector'
import QuestionInput from './question-items/QuestionInput'
import OptionalAnswer from './question-items/OptionalAnswer'
import DescriptiveAnswer from './question-items/DescriptiveAnswer'
import SurveyItemActions from './question-items/SurveyItemActions'
import { COMMON_STYLES } from './constants'

const SurveyItems = ({ surveyItemId, surveyItems, onSurveyItemsChange, onDeleteQuestion }) => {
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
    const newId = Math.max(...answerItems.map(item => item.id), 0) + 1
    setAnswerItems([...answerItems, { id: newId, value: '', checked: false }])
  }

  // 설문조사 유형에 따라 답변 컴포넌트 렌더링
  const renderAnswerComponent = () => {
    // 객관식 (단일/복수)
    if (surveyType === 'single' || surveyType === 'multiple') {
      return <OptionalAnswer filterType={surveyType} answerItems={answerItems} onAnswerItemsChange={setAnswerItems} />
    }

    // 주관식
    if (surveyType === 'subjective') {
      return (
        <Controller
          name='subjectiveAnswer'
          control={control}
          render={({ field }) => <DescriptiveAnswer value={field.value} onChange={field.onChange} />}
        />
      )
    }

    return null
  }

  return (
    <BrandCard>
      <BrandCardContent>
        {/* 설문조사 유형 선택 */}
        <QuestionTypeSelector
          surveyType={surveyType}
          replyRequired={replyRequired}
          onSurveyTypeChange={handleSurveyTypeChange}
          onReplyRequiredChange={setReplyRequired}
        />

        {/* 질문 입력 */}
        <Box sx={COMMON_STYLES.questionInputBox}>
          <QuestionInput control={control} />
          {renderAnswerComponent()}
        </Box>

        {/* 설문 항목 액션 버튼 (답변 추가/질문 삭제, 질문 위/아래 이동) */}
        <SurveyItemActions
          surveyType={surveyType}
          surveyItemId={surveyItemId}
          surveyItems={surveyItems}
          onSurveyItemsChange={onSurveyItemsChange}
          onDeleteQuestion={onDeleteQuestion}
          onAddAnswer={handleAddAnswer}
        />
      </BrandCardContent>
    </BrandCard>
  )
}

export default SurveyItems
