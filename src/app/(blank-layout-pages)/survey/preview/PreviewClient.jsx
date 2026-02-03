'use client'

import { useState, useEffect } from 'react'

import { useSearchParams } from 'next/navigation'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormGroup from '@mui/material/FormGroup'
import Checkbox from '@mui/material/Checkbox'

import Divider from '@mui/material/Divider'
import Button from '@mui/material/Button'

import CustomTextField from '@/@core/components/mui/TextField'
//import { SURVEY_MOCK_DATA } from '@/app/(dashboard)/brand/survey/_components/shared/mockData'
import { formatDate, getImageSrc } from './_components/utils'
import { SurveyPreviewCard } from './_components/styles'
import api from '@/api/brandApi'

const QuestionAnswer = ({ questionType, answerList }) => {
  if (questionType === 'single-choice') {
    return (
      <FormControl disabled value='disabled-unchecked' sx={{ mt: 2, ml: 2 }}>
        <RadioGroup>
          {answerList.map(answer => (
            <FormControlLabel
              key={answer.id}
              value={answer.id}
              control={<Radio sx={{ padding: '6px' }} />}
              label={
                <Typography variant='body1' color='text.primary'>
                  {answer.answer}
                </Typography>
              }
            />
          ))}
        </RadioGroup>
      </FormControl>
    )
  } else if (questionType === 'multi-choice') {
    return (
      <FormGroup disabled value='disabled-unchecked' sx={{ mt: 2, ml: 2 }}>
        {answerList.map(answer => (
          <FormControlLabel
            key={answer.id}
            disabled
            control={<Checkbox sx={{ padding: '6px' }} />}
            label={
              <Typography variant='body1' color='text.primary'>
                {answer.answer}
              </Typography>
            }
          />
        ))}
      </FormGroup>
    )
  } else if (questionType === 'essay') {
    return (
      <Box sx={{ mt: 4, mx: 3 }}>
        <CustomTextField
          fullWidth
          multiline
          minRows={4}
          disabled
          placeholder='설문조사 안내 메시지를 입력하세요.'
          sx={{
            '& .MuiInputBase-root': {
              backgroundColor: 'action.disabledBackground'
            }
          }}
        />
      </Box>
    )
  }

  return null
}

export default function SurveyPreviewClient() {
  const searchParams = useSearchParams()
  const surveyId = searchParams.get('surveyId')
  const surveyIdNum = surveyId ? parseInt(surveyId) : null
  const [survey, setSurvey] = useState(null)

  useEffect(() => {
    api
      .surveyManageApi()
      .getFetchSurvey({
        sendData: {
          surveyId: surveyIdNum
        }
      })
      .then(result => {
        if (result.data.code !== 0) throw result.data.message
        setSurvey(result.data.data)
      })
  }, [surveyIdNum])

  if (!survey) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant='h6'>설문조사를 찾을 수 없습니다.</Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ width: '100%', minHeight: '100vh' }}>
      <Box sx={{ backgroundColor: 'background.paper', width: '100%' }}>
        <Box sx={{ maxWidth: '900px', margin: '0 auto' }}>
          {survey.surveyImage && (
            <Box
              component='img'
              src={survey.surveyImage}
              alt={survey.surveyName}
              sx={{
                width: '100%',
                height: '245px',
                objectFit: 'cover',
                display: 'block'
              }}
            />
          )}
          <Box sx={{ p: 6, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant='h4'>{survey.surveyName}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant='body1Medium' component='span' color='primary.main' mr={1}>
                  시작
                </Typography>
                <Typography variant='body1' component='span' color='text.secondary'>
                  {formatDate(survey.startDate)}
                </Typography>
                <Typography variant='body1' component='span' color='text.secondary'>
                  ~
                </Typography>
                <Typography variant='body1Medium' component='span' color='primary.main' mr={1}>
                  종료
                </Typography>
                <Typography variant='body1' component='span' color='text.secondary'>
                  {formatDate(survey.endDate)}
                </Typography>
              </Box>
            </Box>
            <Divider sx={{ borderColor: 'divider', borderStyle: 'dashed' }} />

            <Typography variant='body1' color='text.secondary'>
              {survey.surveyContent}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ backgroundColor: 'customColors.bodyBg', width: '100%', pb: 4 }}>
        <Box sx={{ maxWidth: '900px', margin: '0 auto', p: 6 }}>
          {survey.surveyTemplates.map((content, _) => (
            <SurveyPreviewCard key={content.templateId}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, px: '6px' }}>
                {content.mandatory && (
                  <Typography variant='h5' component='span' color='primary.main'>
                    (필수)
                  </Typography>
                )}
                <Typography variant='h5' component='span'>
                  {content.title}
                </Typography>
              </Box>

              <QuestionAnswer
                questionType={
                  content.templateType === 'RADIO'
                    ? 'single-choice'
                    : content.templateType === 'CHECKBOX'
                      ? 'multi-choice'
                      : 'essay'
                }
                answerList={content.buttons.map(v => ({ answer: v.value, id: v.key }))}
              />
            </SurveyPreviewCard>
          ))}
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Button variant='contained' color='primary'>
              설문 완료
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
