/* MUI Imports */
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'

/* Custom Components Imports */
import { BrandCard, BrandCardContent } from '@brand/components'
import { formatDate, getActualSurveyStatus } from '@features/brand/survey/lib'
import { StatusChip } from '@app/(dashboard)/brand/[brandId]/survey/_components/shared/StatusChip'
import { SurveyActionButtonStyles } from '@features/brand/survey/lib/styles'

/* Constants Imports */
import { SURVEY_ACTION_BUTTONS } from '@features/brand/survey/lib/constants'

/**
 * 설문조사 정보 (제목, 기간, 업데이트일)
 */
const SurveyInfo = ({ survey, updateDate }) => {
  return (
    <Box sx={{ width: '640px', flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Typography variant='h6'>{survey.title}</Typography>
      <Box sx={{ alignItems: 'center', gap: '4px' }}>
        <Box>
          <Typography variant='body2' component='span' color='primary.main' sx={{ fontWeight: '500' }}>
            기간
          </Typography>
          <Typography variant='body2' component='span' color='text.secondary' sx={{ ml: 1 }}>
            {formatDate(survey.startDate)} ~ {formatDate(survey.endDate)}
          </Typography>
        </Box>
        <Box>
          <Typography variant='body2' component='span' color='primary.main' sx={{ fontWeight: '500' }}>
            업데이트
          </Typography>
          <Typography variant='body2' component='span' color='secondary' sx={{ ml: 1 }}>
            {formatDate(updateDate)}
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}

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
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: '7px',
        justifyContent: isScheduled ? 'center' : 'flex-start',
        alignSelf: isScheduled ? 'center' : 'flex-start'
      }}
    >
      {/* 설문보기 버튼 (공통) */}
      <ActionButton buttonType='view' sx={{ marginTop: isScheduled ? 0 : '3px' }} surveyId={surveyId} />

      {/* 상태별 액션 버튼 */}
      {surveyType === 'in-progress' && <ActionButton buttonType='in-progress' />}
      {surveyType === 'waiting' && <ActionButton buttonType='waiting' />}
      {surveyType === 'completed' && <ActionButton buttonType='completed' />}
    </Box>
  )
}

/**
 * 수정/삭제 버튼
 * - 대기/예정: 활성화, 검은색 텍스트
 * - 진행중/완료: 비활성화, secondary.mainOpacity 색상
 */
const EditDeleteButtons = ({ surveyType }) => {
  const isDisabled = surveyType === 'in-progress' || surveyType === 'completed'

  const buttonSx = theme => ({
    color: theme.palette.text.secondary,
    py: '5px',
    px: 0,
    minWidth: 0,
    '&.MuiButton-root': {
      paddingLeft: 0,
      paddingRight: 0
    }
  })

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignSelf: 'flex-center',
        gap: '4px'
      }}
    >
      <Button variant='none' size='small' disabled={isDisabled} sx={buttonSx}>
        <i className='tabler-edit text-[18px] mr-1' />
        수정
      </Button>
      <Button variant='none' size='small' disabled={isDisabled} sx={buttonSx}>
        <i className='tabler-trash text-[18px] mr-1' />
        삭제
      </Button>
    </Box>
  )
}

// ** 여기만 export
// ** 설문조사 카드 메인 컴포넌트
export const SurveyCard = ({ survey }) => {
  // 업데이트일은 임시로 시작일로 설정 (실제 데이터에 맞게 수정 필요)
  const updateDate = survey.startDate

  // 기간에 따라 실제 상태 계산
  const actualStatus = getActualSurveyStatus(survey)

  return (
    <BrandCard sx={{ mb: 2 }}>
      <BrandCardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          {/* 상태 칩 - 실제 상태 사용 */}
          <StatusChip surveyType={actualStatus} />

          {/* 설문조사 정보 */}
          <SurveyInfo survey={survey} updateDate={updateDate} />

          {/* 액션 버튼 영역 */}
          <Box sx={{ display: 'flex', alignItems: 'stretch', gap: '24px' }}>
            {/* 설문보기/상태별 액션 버튼 - 실제 상태 사용 */}
            <SurveyActionButtons surveyType={actualStatus} surveyId={survey.id} />

            {/* 구분선 */}
            <Divider orientation='vertical' flexItem />

            {/* 수정/삭제 버튼 - 실제 상태 사용 */}
            <EditDeleteButtons surveyType={actualStatus} />
          </Box>
        </Box>
      </BrandCardContent>
    </BrandCard>
  )
}
