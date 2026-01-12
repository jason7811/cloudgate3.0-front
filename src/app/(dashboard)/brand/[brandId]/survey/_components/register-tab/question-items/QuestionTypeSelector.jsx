'use client'

/**
 * 설문조사 유형 선택 컴포넌트
 * 설문조사 유형(객관식-단일/복수, 주관식) 선택 및 답변 필수 여부 체크박스
 */
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

/* Custom Components */
import { SelectTwc } from '@/components/forms/SelectTwc'
import { CheckboxTwc } from '@/components/forms/Checkbox'

/* Constants */
import {
  SURVEY_TYPE_OPTIONS,
  REPLY_REQUIRED_OPTIONS
} from '@/app/(dashboard)/brand/[brandId]/survey/_components/shared/constants'

const QuestionTypeSelector = ({ surveyType, replyRequired, onSurveyTypeChange, onReplyRequiredChange }) => {
  // 설문조사 유형 선택 핸들러
  const handleSelectCallback = data => {
    const value = data[SURVEY_TYPE_OPTIONS.id] || ''
    onSurveyTypeChange(value)
  }

  // 답변 필수 체크박스 변경 핸들러
  const handleCheckboxChange = data => {
    onReplyRequiredChange(data.replyRequired || '')
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '20px', width: '100%' }}>
      <Typography variant='h6' sx={{ flexShrink: 0 }}>
        설문조사 유형
      </Typography>
      <SelectTwc
        listData={SURVEY_TYPE_OPTIONS}
        value={surveyType}
        useAll={false}
        callbackData={handleSelectCallback}
        sx={{ flex: 1, minWidth: 0 }}
      />
      <Box sx={{ flexShrink: 0, margin: 0, padding: 0 }}>
        <CheckboxTwc
          value={replyRequired}
          setKey='key'
          listData={REPLY_REQUIRED_OPTIONS}
          callbackData={handleCheckboxChange}
          sx={{ mr: 0, mt: 0 }}
        />
      </Box>
    </Box>
  )
}

export default QuestionTypeSelector
