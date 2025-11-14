'use client'

import { useState } from 'react'
import { SelectTwc } from '@/components/SelectTwc'
import { CheckboxTwc } from '@/components/Checkbox'
import { BrandCard, BrandCardContent } from '@/@brand/components'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import CustomTextField from '@/@core/components/mui/TextField'
import { Controller, useForm } from 'react-hook-form'
import OptionalAnswer from './OptionalAnswer'
import UpDownButton from './UpDownButton'
import DescriptiveAnswer from './DescriptiveAnswer'

// 설문조사 유형 Select 데이터
const selectData = {
  id: 'category',
  data: [
    { id: 'single', name: '객관식 - 단일 답변' },
    { id: 'multiple', name: '객관식 - 복수 답변' },
    { id: 'subjective', name: '주관식' }
  ]
}

const SurveyItems = ({ surveyItemId, surveyItems, onSurveyItemsChange, onDeleteQuestion }) => {
  const [selectValue, setSelectValue] = useState('single')
  const [replyRequired, setReplyRequired] = useState('')
  const [answerItems, setAnswerItems] = useState([{ id: 1, value: '', checked: false }])

  const { control, watch } = useForm({
    defaultValues: {
      question: '',
      subjectiveAnswer: ''
    }
  })

  const question = watch('question')

  const handleSelectCallback = data => {
    const value = data[selectData.id] || ''
    setSelectValue(value)
    // 유형 변경 시 답변 항목 초기화
    setAnswerItems([{ id: 1, value: '', checked: false }])
  }

  const handleFeatureChange = data => {
    setReplyRequired(data.replyRequired || '')
  }

  // 답변 추가 핸들러
  const handleAddAnswer = () => {
    const newId = Math.max(...answerItems.map(item => item.id), 0) + 1
    setAnswerItems([...answerItems, { id: newId, value: '', checked: false }])
  }

  return (
    <>
      <BrandCard>
        <BrandCardContent>
          {/* 공통 질문 유형 선택 영역 */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '20px', width: '100%' }}>
            <Typography variant='h6' sx={{ flexShrink: 0 }}>
              설문조사 유형
            </Typography>
            <SelectTwc
              listData={selectData}
              value={selectValue}
              useAll={false}
              callbackData={handleSelectCallback}
              sx={{ flex: 1, minWidth: 0 }}
            />
            <Box sx={{ flexShrink: 0, margin: 0, padding: 0 }}>
              <CheckboxTwc
                value={replyRequired}
                setKey='key'
                listData={{
                  id: 'replyRequired',
                  label: '',
                  data: [{ key: 'replyRequired', name: '답변 필수' }]
                }}
                callbackData={handleFeatureChange}
                sx={{ mr: 0, mt: 0 }}
              />
            </Box>
          </Box>
          {/* 공통 질문 입력 영역 */}
          <Box
            width='100%'
            border={1}
            borderColor='customColors.inputBorder'
            borderRadius='6px'
            pt='24px'
            pb='24px'
            px={3}
            mt='16px'
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >
            <Controller
              name='question'
              control={control}
              render={({ field }) => {
                const handleChange = e => {
                  const newValue = e.target.value
                  // 50자를 초과하지 않으면 업데이트
                  if (newValue.length <= 50) {
                    field.onChange(e)
                  }
                }

                return (
                  <CustomTextField
                    {...field}
                    onChange={handleChange}
                    sx={{
                      width: '864px',
                      '& .MuiInputBase-root': {
                        height: '56px'
                      }
                    }}
                    placeholder='설문조사 질문 내용을 입력하세요.'
                  />
                )
              }}
            />
            <Divider sx={{ width: '864px', my: '16px' }} />

            {/* 객관식 - 단일 답변 */}
            {selectValue === 'single' && (
              <OptionalAnswer
                filterType='single'
                answerItems={answerItems}
                onAnswerItemsChange={setAnswerItems}
                onAddAnswer={handleAddAnswer}
              />
            )}

            {/* 객관식 - 복수 답변 */}
            {selectValue === 'multiple' && (
              <OptionalAnswer
                filterType='multiple'
                answerItems={answerItems}
                onAnswerItemsChange={setAnswerItems}
                onAddAnswer={handleAddAnswer}
              />
            )}

            {/* 주관식 답변 */}
            {selectValue === 'subjective' && (
              <Controller
                name='subjectiveAnswer'
                control={control}
                render={({ field }) => <DescriptiveAnswer value={field.value} onChange={field.onChange} />}
              />
            )}
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: selectValue === 'subjective' ? 'flex-end' : 'space-between',
              alignItems: 'center',
              gap: 1,
              mt: 4,
              position: 'relative'
            }}
          >
            <Box
              sx={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '10px' }}
            >
              {(selectValue === 'single' || selectValue === 'multiple') && (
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
    </>
  )
}

export default SurveyItems
