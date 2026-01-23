'use client'

/**
 * 주관식 답변 컴포넌트
 * 주관식 답변을 입력하는 텍스트 영역 (최대 1000자)
 */
import Box from '@mui/material/Box'

import CustomTextField from '@core/components/mui/TextField'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import { SUBJECTIVE_ANSWER_MAX_LENGTH } from '@/app/(dashboard)/brand/survey/_components/shared/const'

const SubjectiveAnswer = ({ value, onChange }) => {
  // 현재 입력된 글자 수
  const subjectiveCount = (value || '').length

  // 최대 길이 제한 핸들러
  const handleChange = e => {
    const newValue = e.target.value

    if (newValue.length <= SUBJECTIVE_ANSWER_MAX_LENGTH) {
      onChange(e)
    }
  }

  return (
    <Box sx={{ position: 'relative', width: '864px' }}>
      <CustomTextField
        value={value || ''}
        onChange={handleChange}
        fullWidth
        multiline
        minRows={4}
        disabled
        placeholder={`질문에 대한 답변을 ${SUBJECTIVE_ANSWER_MAX_LENGTH.toLocaleString()}자 이내로 답변하세요.`}
      />
      <TextCountLabel value={subjectiveCount} limit={SUBJECTIVE_ANSWER_MAX_LENGTH} />
    </Box>
  )
}

export default SubjectiveAnswer
