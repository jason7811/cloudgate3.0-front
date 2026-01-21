'use client'

/**
 * 설문조사 질문 항목 컴포넌트
 * 질문 유형 선택, 질문 입력, 답변 입력, 액션 버튼을 포함하는 메인 컴포넌트
 */
import { useState, useRef, useEffect } from 'react'

import { useSearchParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'

/* MUI Components */
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'

/* Custom Components */
import { BaseCard, BaseCardContent } from '@brand/components'
import UpDownButton from './UpDownButton'
import { QuestionInputStyle } from './style'
import CustomTextField from '@core/components/mui/TextField'
import { QuestionTypeSelector, OptionalAnswer, SubjectiveAnswer } from './question-items'

const SurveyQuestionItem = ({
  surveyItemId,
  surveyItems,
  onSurveyItemsChange,
  onDeleteQuestion,
  updateSurveyItemById,
  saveFieldError,
  surveyItem
}) => {
  // 설문조사 유형 (single: 객관식 단일, multiple: 객관식 복수, subjective: 주관식)
  const [surveyType, setSurveyType] = useState('single')

  // 답변 필수 여부
  const [replyRequired, setReplyRequired] = useState('')

  // 객관식 답변 항목 목록
  const [answerItems, setAnswerItems] = useState([{ id: 1, value: '' }])

  const requestRef = useRef({ templateType: 'RADIO', mandatory: false, title: '', buttons: [] })

  // react-hook-form 컨트롤러
  const { control, watch, setValue } = useForm({
    defaultValues: {
      question: '',
      subjectiveAnswer: ''
    }
  })

  const searchParams = useSearchParams()
  const surveyId = searchParams.get('surveyId')

  useEffect(() => {
    if (surveyId) {
      // 수정 화면 데이터 세팅
      if (surveyItem.templateId) {
        setValue('question', surveyItem.title)
        setSurveyType(
          surveyItem.templateType === 'RADIO'
            ? 'single'
            : surveyItem.templateType === 'CHECKBOX'
              ? 'multiple'
              : 'subjective'
        )
        setAnswerItems(
          surveyItem.buttons.map(v => {
            return {
              id: v.key,
              value: v.value
            }
          })
        )
      }
    }
  }, [surveyId])

  // 폼 필드 실시간 감시 (실시간 값 추적)
  const question = watch('question') // 질문 제목

  const changeQuestion = event => {
    const question = event.target.value

    requestRef.current = {
      ...requestRef.current,
      title: question
    }

    requestAnimationFrame(() => {
      updateSurveyItemById(surveyItemId, requestRef.current)
    })

    setValue('question', question)
  }

  // 설문조사 유형 변경 핸들러
  const handleSurveyTypeChange = newType => {
    setSurveyType(newType)

    // 유형 변경 시 답변 항목 초기화
    setAnswerItems([{ id: 1, value: '' }])

    requestRef.current = {
      ...requestRef.current,
      templateType: newType === 'single' ? 'RADIO' : newType === 'multiple' ? 'CHECKBOX' : 'TEXT',
      buttons: []
    }
    requestAnimationFrame(() => {
      updateSurveyItemById(surveyItemId, requestRef.current)
    })
  }

  // 객관식 답변 추가 핸들러
  const handleAddAnswer = () => {
    let buttons = []

    setAnswerItems(prev => {
      const newId = Math.max(...prev.map(item => item.id), 0) + 1

      buttons = [...prev, { id: newId, value: '' }]

      return [...prev, { id: newId, value: '' }]
    })

    requestRef.current = {
      ...requestRef.current,
      buttons: buttons.map(v => {
        return {
          value: v.value
        }
      })
    }

    requestAnimationFrame(() => {
      updateSurveyItemById(surveyItemId, requestRef.current)
    })
  }

  // 객관식 유형 여부 (객관식일 때만 답변 추가 버튼 표시)
  const isOptionalType = surveyType === 'single' || surveyType === 'multiple'

  // 설문조사 유형에 따라 답변 컴포넌트 렌더링
  const renderAnswerComponent = () => {
    // 객관식 (단일/복수)
    if (surveyType === 'single' || surveyType === 'multiple') {
      return (
        <OptionalAnswer
          filterType={surveyType}
          answerItems={answerItems}
          onAnswerItemsChange={value => {
            setAnswerItems(value)

            requestRef.current = {
              ...requestRef.current,
              buttons: value.map(v => {
                return {
                  value: v.value
                }
              })
            }

            requestAnimationFrame(() => {
              updateSurveyItemById(surveyItemId, requestRef.current)
            })
          }}
          saveFieldError={saveFieldError}
        />
      )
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
    <BaseCard>
      <BaseCardContent>
        {/* 설문조사 유형 선택 */}
        <QuestionTypeSelector
          surveyType={surveyType}
          replyRequired={replyRequired}
          onSurveyTypeChange={handleSurveyTypeChange}
          onReplyRequiredChange={value => {
            setReplyRequired(value)
            requestRef.current = { ...requestRef.current, mandatory: value === 'replyRequired' }
            requestAnimationFrame(() => {
              updateSurveyItemById(surveyItemId, requestRef.current)
            })
          }}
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
                    onChange={changeQuestion}
                    sx={QuestionInputStyle.questionTextField}
                    placeholder='설문조사 질문 내용을 입력하세요.'
                    error={saveFieldError && (!question || !question.length)}
                    helperText={
                      saveFieldError && (!question || !question.length) ? '설문조사 질문 내용을 입력해 주세요.' : ''
                    }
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
      </BaseCardContent>
    </BaseCard>
  )
}

export default SurveyQuestionItem
