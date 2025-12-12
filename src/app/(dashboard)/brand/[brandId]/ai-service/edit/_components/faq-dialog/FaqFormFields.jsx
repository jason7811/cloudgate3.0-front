import Grid from '@mui/material/Grid2'
import { Controller } from 'react-hook-form'
import CustomTextField from '@core/components/mui/TextField'

/**
 * FAQ 질문/답변 입력 필드 컴포넌트
 */
const FaqFormFields = ({ control, errors, disabled = false, readOnly = false }) => {
  return (
    <>
      {/* 질문 */}
      <Grid size={12}>
        <Controller
          name='question'
          control={control}
          render={({ field }) => (
            <CustomTextField
              {...field}
              fullWidth
              labelText='질문'
              required
              value={field.value || ''}
              placeholder='질문을 입력하세요.'
              error={Boolean(errors.question)}
              {...(errors.question && { helperText: errors.question.message })}
              multiline
              maxLength={100}
              inputProps={{ maxLength: 100, readOnly }}
            />
          )}
        />
      </Grid>

      {/* 답변 */}
      <Grid size={12} sx={{ flex: 1, display: 'flex', flexDirection: 'column', height: '170px' }}>
        <Controller
          name='answer'
          control={control}
          render={({ field }) => (
            <CustomTextField
              {...field}
              fullWidth
              labelText='답변'
              required
              value={field.value || ''}
              placeholder='답변을 입력하세요.'
              error={Boolean(errors.answer)}
              {...(errors.answer && { helperText: errors.answer.message })}
              multiline
              maxLength={1000}
              inputProps={{ maxLength: 1000, readOnly }}
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                '& .MuiInputBase-root': {
                  flex: 1,
                  display: 'flex',
                  height: '150px'
                },
                '& .MuiInputBase-input': {
                  flex: 1,
                  minHeight: '150px',
                  height: '100%',
                  overflow: 'auto !important'
                }
              }}
            />
          )}
        />
      </Grid>
    </>
  )
}

export default FaqFormFields
