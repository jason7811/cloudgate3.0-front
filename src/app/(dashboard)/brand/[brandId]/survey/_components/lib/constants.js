{
  /* 설문조사 최상단 탭 제목 */
}
export const SURVEY_TAB_TITLE = {
  SURVEY_SETTING: {
    title: '설문조사 설정',
    subtitle: '상담한 고객님을 대상으로 설문조사 진행을 설정할 수 있습니다.',
    tooltipTitle: `∙ 설문조사 알림 톡 템플릿 수정은 기존 알림톡 템플릿 삭제 후, 새로운 템플릿 등록이 가능합니다.
    ∙ 알림톡 템플릿을 삭제한 경우 설문조사 사용 설정이 ‘사용 안 함’ 상태로 변경됩니다.`
  },
  CREATE_SURVEY: {
    title: '설문조사 등록',
    subtitle: '브랜드별로 설문조사 등록을 할 수 있습니다.'
  },
  SURVEY_PROGRESS: {
    title: '설문조사 진행 상태',
    subtitle: '브랜드별로 설문조사 진행 상태를 관리할 수 있습니다.'
  }
}

{
  /* 설문조사 설정  */
}
// 설문조사 설정 툴팁 내용
export const SURVEY_SETTING_TOOLTIP_CONTENTS = {
  SURVEY_USE: `툴팁 내용 추후 여쭤보기~!!`,

  TALK_AUTO_SEND_TIME: `콜 상담에서는 등록된 메시지와 링크 URL이 후처리 시 SMS 및 알림톡으로 전송됩니다.`,

  CALL_SEND_CHANNEL: `툴팁 내용 추후 여쭤보기~!!`,

  NOTICE_MESSAGE: `∙ 입력하신 내용은 채팅 상담에만 반영되며, 알림톡 메시지는 담당자를 통해 템플릿으로 등록할 수 있습니다.
    ∙ 알림톡 템플릿 반영 내역은 메시지>메시지 발송>카카오 알림톡> 템플릿 선택 창에서 확인할 수 있습니다.`
}

export const SURVEY_SETTING_TALK_AUTO_SEND_TIME_CONTENTS = {
  COUNSELOR_FINISH: '・ 상담사가 상담 종료 시 설문조사 참여 안내 전송 여부를 결정하고 보낼 수 있습니다.',
  CUSTOMER_FINISH: `・고객이 상담 종료 시 팝업으로 설문조사 참여 안내가 전송됩니다.
                    ・웹챗에서만 적용되며, 다른 상담채널에는 설문조사 참여 안내가 발송되지 않습니다.`,
  AFTER_GREETING: '・상담 인사말(자동 메시지)가 전송된 직후, 설문조사 참여 메시지가 자동 전송됩니다.',
  AFTER_WAITING_MESSAGE: '・상담 대기 메시지(자동 메시지)가 전송된 직후, 설문조사 참여 메시지가 자동 전송됩니다.'
}
