// Config Imports
import themeConfig from '@configs/themeConfig'

export const AI_SERVICE_TAB_TITLE = {
  'ai faq': {
    title: 'AI FAQ 어시스턴트',
    subtitle: '자주 찾는 질문을 등록하여 상담 시 질문에 대한 AI 추천 답변을 설정할 수 있습니다.'
  },
  'ai chatbot': {
    title: 'AI 챗봇 설정',
    subtitle: 'AI 챗봇 사용 여부 및 사용 설정 시간을 관리할 수 있습니다.'
  }
}

export const AI_CHATBOT_INFO_BOX_CONTENT = `∙ 상담 시 AI 챗봇 사용에 대한 시간을 설정할 수 있으며, 항시 사용 시 상담 운영 시간외에도 AI 챗봇 상담 인입이 가능합니다.
∙ 상담 운영 일정외 상담 접수 불가 상태일 경우 AI 챗봇 사용 상태여도 AI 챗봇 상담 인입이 불가합니다.`
export const AI_FAQ_INFO_BOX_CONTENT = [
  '∙ 등록된 어시스턴트를 선택하여 사용하면 상담 시 문의에 대한 추천 FAQ를 선택하여 빠른 응대가 가능합니다.',
  '∙ 어시스턴트는 최대 2개까지 등록 가능하며, 이용 중인 어시스턴트는 FAQ 추가 등록 및 수정 또는 삭제가 불가합니다.',
  '∙ 어시스턴트 변경 시 새로운 설정으로 반영되기까지 일정 시간이 소요될 수 있습니다.'
]

export const FAQ_DIALOG_INFO_BOX_CONTENT = `질문 유형 등록 시 추가는 가능하나 삭제/수정은 불가하며, 동일한 분류명으로 추가는 불가합니다.`
