import { Typography } from '@mui/material'

export const AI_FAQ_INFO_BOX_CONTENT = [
  '∙ 등록된 어시스턴트를 선택하여 사용하면 상담 시 문의에 대한 추천 FAQ를 선택하여 빠른 응대가 가능합니다.',
  '∙ 어시스턴트는 최대 2개까지 등록 가능하며, 이용 중인 어시스턴트는 FAQ 추가 등록 및 수정 또는 삭제가 불가합니다.',
  <Typography variant='body2' color='primary.main'>
    ∙ 어시스턴트 변경 시 새로운 설정으로 반영되기까지 일정 시간이 소요될 수 있습니다.
  </Typography>
]

/**
 * 어시스턴트 상태 라벨
 */
export const ASSISTANT_STATUS_LABELS = {
  active: '사용 중',
  syncing: '동기화 중',
  inactive: '미사용'
}
