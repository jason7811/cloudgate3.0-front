'use client'

/**
 * 설문조사 질문 항목 컴포넌트
 * 질문 유형 선택, 질문 입력, 답변 입력, 액션 버튼을 포함하는 메인 컴포넌트
 */
import { BrandCard, BrandCardContent } from '@/@brand/components'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import { Controller } from 'react-hook-form'
import QuestionTypeSelector from './question-items/QuestionTypeSelector'
import OptionalAnswer from './question-items/OptionalAnswer'
import SubjectiveAnswer from './question-items/SubjectiveAnswer'
import { QuestionInputStyle, UpDownButton } from '../../shared'
import { useSurveyItems } from '@features/brand/survey/hooks'
import CustomTextField from '@core/components/mui/TextField'

const SurveyQuestionItem = ({ surveyItemId, surveyItems, onSurveyItemsChange, onDeleteQuestion }) => {
  const {
    surveyType,
    replyRequired,
    answerItems,
    control,
    setSurveyType,
    setReplyRequired,
    setAnswerItems,
    handleAddAnswer
  } = useSurveyItems()

  // 객관식 유형 여부 (객관식일 때만 답변 추가 버튼 표시)
  const isOptionalType = surveyType === 'single' || surveyType === 'multiple'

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
          render={({ field }) => <SubjectiveAnswer value={field.value} onChange={field.onChange} />}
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
          onSurveyTypeChange={setSurveyType}
          onReplyRequiredChange={setReplyRequired}
        />

        {/* 질문/답변 입력 */}
        <Box sx={QuestionInputStyle.questionInputBox}>
          <Controller
            name='question'
            control={control}
            render={({ field }) => {
              return (
                <>
                  <CustomTextField
                    {...field}
                    sx={QuestionInputStyle.questionTextField}
                    placeholder='설문조사 질문 내용을 입력하세요.'
                  />
                  <Divider sx={QuestionInputStyle.divider} />
                </>
              )
            }}
          />
          {renderAnswerComponent()}
        </Box>

        {/* 설문 항목 액션 버튼 (답변 추가/질문 삭제, 질문 위/아래 이동) */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: surveyType === 'subjective' ? 'flex-end' : 'space-between',
            alignItems: 'center',
            gap: 1,
            mt: 4,
            position: 'relative'
          }}
        >
          <Box sx={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '10px' }}>
            {isOptionalType && (
              <Button size='small' variant='outlined' onClick={handleAddAnswer} color='primary'>
                답변 추가
              </Button>
            )}
            <Button size='small' variant='outlined' onClick={() => onDeleteQuestion(surveyItemId)} color='secondary'>
              질문 삭제
            </Button>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, marginLeft: 'auto' }}>
            <UpDownButton
              icon='tabler-arrow-up'
              direction='up'
              itemId={surveyItemId}
              items={surveyItems}
              onItemsChange={onSurveyItemsChange}
            />
            <UpDownButton
              icon='tabler-arrow-down'
              direction='down'
              itemId={surveyItemId}
              items={surveyItems}
              onItemsChange={onSurveyItemsChange}
            />
          </Box>
        </Box>
      </BrandCardContent>
    </BrandCard>
  )
}

export default SurveyQuestionItem
