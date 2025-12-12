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

/**
 * 어시스턴트 상태 라벨
 */
export const ASSISTANT_STATUS_LABELS = {
  active: '사용 중',
  syncing: '동기화 중',
  inactive: '미사용'
}
