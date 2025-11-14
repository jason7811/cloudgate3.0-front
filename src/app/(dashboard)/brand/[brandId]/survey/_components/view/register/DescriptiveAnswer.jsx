'use client'

import Box from '@mui/material/Box'
import CustomTextField from '@/@core/components/mui/TextField'
import TextCountLabel from '@/components/TextCountLabel/TextCountLabel'

const DescriptiveAnswer = ({ value, onChange }) => {
  const subjectiveCount = (value || '').length

  const handleChange = e => {
    const newValue = e.target.value
    if (newValue.length <= 1000) {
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
        placeholder='질문에 대한 답변을 1,000자 이내로 답변하세요.'
      />
      <TextCountLabel value={subjectiveCount} limit={1000} />
    </Box>
  )
}

export default DescriptiveAnswer
