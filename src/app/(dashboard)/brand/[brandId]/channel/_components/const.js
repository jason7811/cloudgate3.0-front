import { Typography } from '@mui/material'

export const CHANNEL_GUIDE_URL = {
  webchat: 'https://thewhitecommunication.notion.site/cec838d03a554db590492aaff5ea26d4',
  message: 'https://thewhitecommunication.notion.site/ca88bd6d3adf4b788dcdb69e26c53504',
  kakao_alarm: 'https://thewhitecommunication.notion.site/809766b5160b4354980b93832b3ee622',
  kakao_counsel: 'https://thewhitecommunication.notion.site/ef6ab26d280f42888eda30ccbfdbccb6',
  naver_talk: 'https://thewhitecommunication.notion.site/edf84815ee52488d8b64e39cfa72ebc7',
  email: 'https://thewhitecommunication.notion.site/ac46d9c8b8504979ae969516ede23e7a'
}

// 사용 설정 라디오 옵션 (공통)
export const USE_OPTIONS = [
  { value: 'used', label: '사용' },
  { value: 'unused', label: '사용 안 함' }
]

// 자동 종료 적용 기준 옵션 (웹챗, 카카오 상담톡 자동 종료 설정)
export const AUTO_END_APPLY_CRITERIA_OPTIONS = [
  { value: 'availableTime', label: '채팅 가능 시간에만' },
  { value: 'outsideWorkTime', label: '근무 외 시간도 포함' }
]

// ** 웹챗

// 웹챗 다이얼로그 ProgressBox 아이템
export const WEBCHAT_DIALOG_PROGRESS_ITEMS = [
  {
    icon: 'tabler-settings',
    text: '사용 설정'
  },
  {
    icon: 'tabler-checkbox',
    text: '상담 자동종료시간 설정'
  },
  {
    icon: 'tabler-bell-ringing',
    text: '네이티브 SDK 푸시 알림 설정'
  }
]

// SDK 푸시 알림 사용 설정 정보
export const WEBCHAT_NATIVE_SDK_PUSH_ALARM_INFO = `∙ Android 및 iOS 네이티브 앱을 운영 중이라면, SDK를 연동하여 실시간 푸시 알림을 받을 수 있습니다.
∙ 해당 플랫폼의 푸시 알림 연동을 설정합니다. 체크 시 연동이 활성화되며, 체크 해제 시 연동이 중지되고 해당 플랫폼의 등록 정보는 삭제됩니다.
∙ 현재 푸시 알림은 Firebase Cloud Messaging(FCM) 기반으로 제공합니다.`

// 자동 종료 시간 프리셋 버튼 설정
export const AUTO_END_TIME_PRESETS = [
  { label: '30분', hour: '0hours', minute: '30minutes' },
  { label: '2시간', hour: '2hours', minute: '0minutes' },
  { label: '6시간', hour: '6hours', minute: '0minutes' },
  { label: '8시간', hour: '8hours', minute: '0minutes' }
]

// 자동 종료 시간 설정 - 시간 옵션
export const AUTO_END_TIME_HOUR_OPTIONS = [
  { id: '0hours', name: '0시간' },
  { id: '1hours', name: '1시간' },
  { id: '2hours', name: '2시간' },
  { id: '3hours', name: '3시간' },
  { id: '4hours', name: '4시간' },
  { id: '5hours', name: '5시간' },
  { id: '6hours', name: '6시간' },
  { id: '7hours', name: '7시간' },
  { id: '8hours', name: '8시간' },
  { id: '9hours', name: '9시간' },
  { id: '10hours', name: '10시간' },
  { id: '11hours', name: '11시간' },
  { id: '12hours', name: '12시간' },
  { id: '13hours', name: '13시간' },
  { id: '14hours', name: '14시간' },
  { id: '15hours', name: '15시간' },
  { id: '16hours', name: '16시간' },
  { id: '17hours', name: '17시간' },
  { id: '18hours', name: '18시간' },
  { id: '19hours', name: '19시간' },
  { id: '20hours', name: '20시간' },
  { id: '21hours', name: '21시간' },
  { id: '22hours', name: '22시간' },
  { id: '23hours', name: '23시간' },
  { id: '24hours', name: '24시간' }
]

// 자동 종료 시간 설정 - 분 옵션
export const AUTO_END_TIME_MINUTE_OPTIONS = [
  { id: '0minutes', name: '0분' },
  { id: '10minutes', name: '10분' },
  { id: '20minutes', name: '20분' },
  { id: '30minutes', name: '30분' },
  { id: '40minutes', name: '40분' },
  { id: '50minutes', name: '50분' }
]

//* 카카오 상담톡

export const KAKAO_COUNSEL_CONNECT_STATUS_COMMENT =
  '∙ 연동 후에는 수정이 불가능하며, 수정을 원할 시 연동 해지(발신 프로필 삭제) 후 다시 연동해 주세요.'

export const KAKAO_COUNSEL_DIALOG_TITLE = '카카오톡 상담톡'
export const KAKAO_COUNSEL_DIALOG_SUBTITLE =
  '카카오톡 상담톡은 비즈니스 채널 인증이 완료된 카카오톡 채널만 이용 가능합니다.'
export const KAKAO_COUNSEL_SUCCESS_MESSAGE = '카카오톡 상담톡이 연동되었습니다.'

export const KAKAO_COUNSEL_AUTO_END_TIME_INFO = [
  '∙ 카카오톡 상담톡 자동 종료 사용 설정은 유료 서비스로, 사용 설정 시 종료 시간 전 총 2회 카카오 알림톡 메시지가 발송되며, 발송 건당 비용이 과금됩니다.',
  '∙ 채팅 가능 시간 내 고객이 채팅 시작 후, 해당 상담의 마지막 대화부터 자동 종료 시간이 적용되며 자동 종료 5분 전 / 3분 전 총 2회 고객에게 안내 멘트가 전송됩니다.',
  <Typography variant='body2' color='text.secondary'>
    ∙ <span style={{ color: 'var(--mui-palette-primary-main)' }}>[근무 일정 관리]</span>의 근무 외 시간은 자동 종료
    시간에서 제외됩니다.
  </Typography>,
  '∙ 상담 자동 종료 시간 미설정 시 기본 30일 후 자동 종료됩니다.'
]
