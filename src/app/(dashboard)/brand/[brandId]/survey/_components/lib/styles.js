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
    boxShadow: '0px 2px 8px 0px rgba(47, 43, 61, 0.12)',
    '&:hover': {
      backgroundColor: `${theme.palette.secondary.lightOpacity} !important`
    }
  }),
  'in-progress': theme => ({
    color: theme.palette.primary.main,
    borderColor: theme.palette.primary.main,
    boxShadow: '0px 2px 6px 0px rgba(47, 43, 61, 0.12)',
    '&:hover': {
      backgroundColor: `${theme.palette.primary.lightOpacity} !important`
    }
  }),
  waiting: theme => ({
    color: theme.palette.success.main,
    borderColor: theme.palette.success.main,
    boxShadow: '0px 2px 6px 0px rgba(47, 43, 61, 0.12)',
    '&:hover': {
      backgroundColor: `${theme.palette.success.lightOpacity} !important`
    }
  }),
  completed: theme => ({
    color: theme.palette.secondary.main,
    borderColor: theme.palette.secondary.main,
    boxShadow: '0px 2px 8px 0px rgba(47, 43, 61, 0.12)',
    '&:hover': {
      backgroundColor: `${theme.palette.secondary.lightOpacity} !important`
    }
  })
}
