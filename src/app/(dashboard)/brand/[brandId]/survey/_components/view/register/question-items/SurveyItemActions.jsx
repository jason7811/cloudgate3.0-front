'use client'

/**
 * 설문 항목 액션 버튼 컴포넌트
 * 답변 추가, 질문 삭제, 위/아래 이동 버튼을 포함
 */
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import UpDownButton from '../UpDownButton'

const SurveyItemActions = ({
  surveyType,
  surveyItemId,
  surveyItems,
  onSurveyItemsChange,
  onDeleteQuestion,
  onAddAnswer
}) => {
  // 객관식 유형 여부 (객관식일 때만 답변 추가 버튼 표시)
  const isOptionalType = surveyType === 'single' || surveyType === 'multiple'

  return (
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
          <Button size='small' variant='outlined' onClick={onAddAnswer} color='primary'>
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
  )
}

export default SurveyItemActions
