import { Typography } from '@mui/material'

export const NAVER_TALK_DIALOG_TITLE = '네이버톡톡'
export const NAVER_TALK_DIALOG_SUBTITLE = '네이버톡톡으로 상담을 진행 하려면 네이버톡톡 파트너 센터 계정이 필요합니다.'
export const NAVER_TALK_WEBHOOK_URL_INSTRUCTION = '∙ 해당 URL을 네이버톡톡 파트너 센터에 입력 후 등록해주세요.'
export const NAVER_TALK_UNLINK_WARNING =
  '∙ 톡톡 파트너 센터에서 직접 챗봇API 이용 약관 철회를 하셔야 합니다.\n미철회시 네이버톡톡 사용이 원활하지 않을수 있습니다.'
export const NAVER_TALK_DIALOG_INFO = {
  title: '네이버톡톡 채널 연동 안내',
  content: [
    '∙ 스마트스토어 연동을 원하실 경우 스마트 스토어와 연결된 톡톡 계정 ID를 입력해주세요.',
    <>
      <Typography variant='body2' color='text.secondary'>
        ∙ 네이버톡톡 승인 시{' '}
        <span style={{ color: 'var(--mui-palette-primary-main)' }}>
          네이버톡톡 파트너 센터와 클라우드게이트는 서로 동기화되지 않습니다.
        </span>
        <br />
        (연동 이후 모든 상담은 클라우드게이트에서 응대하실 것을 권장합니다.)
      </Typography>
    </>,
    '∙ Webhook 이벤트:  네이버톡톡 파트너 센터에서 send, open, leave, friend, echo 이벤트를 모두 선택해주세요.',
    '∙ 네이버톡톡 연동 해지:  톡톡 파트너 센터에서 직접 챗봇 API 이용 약관 철회를 하셔야 합니다. 미철회 시 네이버톡톡 사용이 원활하지 않을 수 있습니다.'
  ]
}
