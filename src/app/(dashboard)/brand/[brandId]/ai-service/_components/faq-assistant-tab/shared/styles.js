/**
 * 어시스턴트 상태별 배지 스타일
 */
export const AssistantStatusStyles = {
  active: theme => ({
    backgroundColor: theme.palette.success.lightOpacity,
    color: theme.palette.success.main
  }),
  syncing: theme => ({
    backgroundColor: theme.palette.warning.lightOpacity,
    color: theme.palette.warning.main
  }),
  inactive: theme => ({
    backgroundColor: theme.palette.secondary.lightOpacity,
    color: theme.palette.secondary.dark
  })
}
