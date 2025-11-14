'use client'

/**
 * 질문 입력 컴포넌트
 * 설문조사 질문 내용을 입력하는 텍스트 필드
 */
import CustomTextField from '@/@core/components/mui/TextField'
import Divider from '@mui/material/Divider'
import { Controller } from 'react-hook-form'
import { COMMON_STYLES } from '../constants'

const QuestionInput = ({ control }) => {
  return (
    <Controller
      name='question'
      control={control}
      render={({ field }) => {
        return (
          <>
            <CustomTextField
              {...field}
              sx={COMMON_STYLES.questionTextField}
              placeholder='설문조사 질문 내용을 입력하세요.'
            />
            <Divider sx={COMMON_STYLES.divider} />
          </>
        )
      }}
    />
  )
}

export default QuestionInput
