export const SurveyProgressChipStyles = {
  completed: theme => ({
    backgroundColor: theme.palette.secondary.lightOpacity,
    color: theme.palette.secondary.dark
  }),
  'in-progress': theme => ({
    backgroundColor: theme.palette.success.lightOpacity,
    color: theme.palette.success.main
  }),
  waiting: theme => ({
    backgroundColor: theme.palette.info.lightOpacity,
    color: theme.palette.info.main
  }),
  scheduled: theme => ({
    backgroundColor: theme.palette.warning.lightOpacity,
    color: theme.palette.warning.main
  })
}

// 설문조사 액션 버튼 스타일
export const SurveyActionButtonStyles = {
  view: theme => ({
    color: theme.palette.secondary.main,
    borderColor: theme.palette.secondary.main,
    '&:hover': {
      backgroundColor: `${theme.palette.secondary.lightOpacity} !important`
    }
  }),
  'in-progress': theme => ({
    color: theme.palette.primary.main,
    borderColor: theme.palette.primary.main,
    '&:hover': {
      backgroundColor: `${theme.palette.primary.lightOpacity} !important`
    }
  }),
  waiting: theme => ({
    color: theme.palette.success.main,
    borderColor: theme.palette.success.main,
    '&:hover': {
      backgroundColor: `${theme.palette.success.lightOpacity} !important`
    }
  }),
  completed: theme => ({
    color: theme.palette.secondary.main,
    borderColor: theme.palette.secondary.main,
    '&:hover': {
      backgroundColor: `${theme.palette.secondary.lightOpacity} !important`
    }
  })
}
