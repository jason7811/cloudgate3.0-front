//** 설문조사 최상단 탭 제목 **//

// Config Imports
import themeConfig from '@configs/themeConfig'

export const SURVEY_TAB_TITLE = {
  'survey setting': {
    title: '설문조사 설정',
    subtitle: '상담한 고객님을 대상으로 설문조사 진행을 설정할 수 있습니다.'
  },
  'survey register': {
    title: '설문조사 등록',
    subtitle: `${themeConfig.brandLabel}별로 설문조사 등록을 할 수 있습니다.`
  },
  'survey progress': {
    title: '설문조사 진행 상태',
    subtitle: `${themeConfig.brandLabel}별로 설문조사 진행 상태를 관리할 수 있습니다.`
  }
}

//** 설문조사 설정  **//

// 설문조사 설정 툴팁 내용
export const SURVEY_SETTING_TOOLTIP_CONTENTS = {
  SURVEY_USE: `∙ 설문조사 알림 톡 템플릿 수정은 기존 알림톡 템플릿 삭제 후, 새로운 템플릿 등록이 가능합니다.
    ∙ 알림톡 템플릿을 삭제한 경우 설문조사 사용 설정이 '사용 안 함' 상태로 변경됩니다.`,

  TALK_AUTO_SEND_TIME: `동일 기간에 여러 개의 설문조사를 진행하는 것은 상담사가 상담 종료 시에만 가능하며,
  진행 중이거나 예정 중이라면 톡 상담 자동 전송 시점을 변경할 수 없습니다.`,

  CALL_SEND_CHANNEL: `콜 상담에서는 등록된 메시지와 링크 URL이 후처리 시 SMS 및 알림톡으로 전송됩니다.`,

  NOTICE_MESSAGE: `∙ 입력하신 내용은 채팅 상담에만 반영되며, 알림톡 메시지는 담당자를 통해 템플릿으로 등록할 수 있습니다.
    ∙ 알림톡 템플릿 반영 내역은 메시지>메시지 발송>카카오 알림톡> 템플릿 선택 창에서 확인할 수 있습니다.`
}

// 톡 상담 시 자동 전송 시점 캡션
export const SURVEY_SETTING_TALK_AUTO_SEND_TIME_CONTENTS = {
  COUNSELOR_FINISH: '상담 종료 시 설문조사 참여 안내 전송 여부를 결정합니다.',
  CUSTOMER_FINISH: `고객이 상댐 종료 시 팝업으로 설문조사 참여 안내가 발송됩니다.
                   (웹챗에서만 적용되며, 다른 상담 채널에는 발송되지 않음)`,
  AFTER_GREETING: '상담 인사말이 전송된 직후, 설문조사 참여 안내가 발송됩니다.',
  AFTER_WAITING_MESSAGE: '상담 대기 메시지가 전송된 직후, 설문조사 참여 안내가 발송됩니다.'
}

// 콜 상담 발송 채널 캡션
export const SURVEY_SETTING_CALL_SEND_CHANNEL_CONTENTS = {
  SMS: '안내 메시지의 길이에 따라 SMS 또는 LMS(44 byte 초과)로 전송됩니다.',
  ALERT_TALK: '등록 완료된 알림톡 메시지의 수정이 필요한 경우 담당자에게 문의해주세요.'
}

//** 설문조사 진행 상태 **//

// 설문조사 진행 상태 칩 라벨
export const SURVEY_PROGRESS_STATUS = {
  'in-progress': '진행',
  waiting: '대기',
  scheduled: '예정',
  completed: '완료'
}

// 설문조사 액션 버튼 텍스트
export const SURVEY_ACTION_BUTTONS = {
  view: '설문보기',
  'in-progress': '설문종료',
  waiting: '설문진행',
  completed: '결과보기'
}

//** 설문조사 등록 **//

// 설문조사 유형 Select 데이터
export const SURVEY_TYPE_OPTIONS = {
  id: 'category',
  data: [
    { id: 'single', name: '객관식 - 단일 답변' },
    { id: 'multiple', name: '객관식 - 복수 답변' },
    { id: 'subjective', name: '주관식' }
  ]
}

// 답변 필수 체크박스 데이터
export const REPLY_REQUIRED_OPTIONS = {
  id: 'replyRequired',
  label: '',
  data: [{ key: 'replyRequired', name: '답변 필수' }]
}

// 설문조사 제목 입력 최대 길이
export const SURVEY_TITLE_MAX_LENGTH = 50

// 주관식 답변 최대 길이
export const SUBJECTIVE_ANSWER_MAX_LENGTH = 1000
