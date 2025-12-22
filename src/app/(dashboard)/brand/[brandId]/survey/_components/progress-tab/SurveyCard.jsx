/* MUI Imports */
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

/* Custom Components Imports */
import { ItemCard } from '@/components/cards/ItemCard'
import { formatDate, getActualSurveyStatus } from '@features/brand/survey/lib'
import { SurveyProgressChipStyles } from '@features/brand/survey/lib/styles'
import { SurveyActionButtonStyles } from '@features/brand/survey/lib/styles'

/* Constants Imports */
import { SURVEY_ACTION_BUTTONS, SURVEY_PROGRESS_STATUS } from '@features/brand/survey/lib/constants'

const handleViewClick = surveyId => {
  window.open(`/survey/preview/${surveyId}`, '_blank', 'scrollbars=yes width=800 resizable=yes')
}

/**
 * 공통 액션 버튼 컴포넌트
 */
const ActionButton = ({ buttonType, sx, surveyId }) => {
  return (
    <Button
      variant='outlined'
      size='small'
      sx={theme => ({
        ...(SurveyActionButtonStyles[buttonType]?.(theme) || SurveyActionButtonStyles.view(theme)),
        ...(typeof sx === 'function' ? sx(theme) : sx)
      })}
      onClick={buttonType === 'view' ? () => handleViewClick(surveyId) : undefined}
    >
      {SURVEY_ACTION_BUTTONS[buttonType] || SURVEY_ACTION_BUTTONS.view}
    </Button>
  )
}
/**
 * 설문보기 및 상태별 액션 버튼
 */
const SurveyActionButtons = ({ surveyType, surveyId }) => {
  const isScheduled = surveyType === 'scheduled'

  return (
    <>
      {/* 설문보기 버튼 (공통) */}
      <ActionButton buttonType='view' sx={{ marginTop: isScheduled ? 0 : '3px' }} surveyId={surveyId} />

      {/* 상태별 액션 버튼 */}
      {surveyType === 'in-progress' && <ActionButton buttonType='in-progress' />}
      {surveyType === 'waiting' && <ActionButton buttonType='waiting' />}
      {surveyType === 'completed' && <ActionButton buttonType='completed' />}
    </>
  )
}

// ** 설문조사 카드 메인 컴포넌트
export const SurveyCard = ({ survey, onEdit, onDelete }) => {
  // 업데이트일은 임시로 시작일로 설정 (실제 데이터에 맞게 수정 필요)
  const updateDate = survey.startDate

  // 기간에 따라 실제 상태 계산
  const actualStatus = getActualSurveyStatus(survey)

  // 상태 배지 설정
  const statusBadge = {
    label: SURVEY_PROGRESS_STATUS[actualStatus] || actualStatus,
    variant: 'survey',
    getStyles: theme => SurveyProgressChipStyles[actualStatus]?.(theme) || SurveyProgressChipStyles.completed(theme)
  }

  // 정보 영역 설정
  const info = {
    title: survey.title,
    metaItems: [
      {
        label: '기간',
        value: `${formatDate(survey.startDate)} ~ ${formatDate(survey.endDate)}`,
        labelColor: 'primary.main',
        valueColor: 'text.secondary'
      },
      {
        label: '업데이트',
        value: formatDate(updateDate),
        labelColor: 'primary.main',
        valueColor: 'secondary'
      }
    ]
  }

  // 수정/삭제 버튼 비활성화 여부
  const isEditDeleteDisabled = actualStatus === 'in-progress' || actualStatus === 'completed'

  // 설문보기/상태별 액션 버튼을 extraContent로 전달
  const isScheduled = actualStatus === 'scheduled'
  const extraContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: isScheduled ? 'center' : 'flex-start',
        alignItems: 'flex-end',
        gap: '7px',
        marginRight: '12px'
      }}
    >
      <SurveyActionButtons surveyType={actualStatus} surveyId={survey.id} />
    </Box>
  )

  return (
    <ItemCard
      statusBadge={statusBadge}
      info={info}
      extraContent={extraContent}
      actions={{
        showDivider: true,
        hasButtons: {
          disabled: isEditDeleteDisabled,
          onEdit: onEdit || (() => {}),
          onDelete: onDelete || (() => {})
        }
      }}
    />
  )
}
