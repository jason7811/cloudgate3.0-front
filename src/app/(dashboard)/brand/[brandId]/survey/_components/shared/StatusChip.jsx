import { Box, Chip } from '@mui/material'
import { SURVEY_PROGRESS_STATUS } from '@/features/brand/survey/lib/constants'
import { SurveyProgressChipStyles } from '@/features/brand/survey/lib/styles'

export const StatusChip = ({ surveyType }) => {
  return (
    <Box sx={{ mr: 4 }}>
      <Chip
        label={SURVEY_PROGRESS_STATUS[surveyType] || surveyType}
        size='small'
        sx={theme => ({
          width: '59px',
          height: 'auto',
          py: '5px',
          px: '10px',
          borderRadius: '20px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          '& .MuiChip-label': {
            padding: 0,
            fontSize: theme.typography.body1.fontSize,
            fontWeight: '500',
            lineHeight: theme.typography.body1.lineHeight,
            textAlign: 'center',
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          },
          ...(SurveyProgressChipStyles[surveyType]?.(theme) || SurveyProgressChipStyles.completed(theme))
        })}
      />
    </Box>
  )
}

