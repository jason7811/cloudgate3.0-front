import * as yup from 'yup'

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

export const AI_FAQ_EDIT_LIST_INFO_BOX_CONTENT = `∙ FAQ 등록 시 고객 질문에 대한 추천 답변으로 설정할 수 있으며, 답변 채택 수는 추천 답변 중 가장 많이 선택한 답변 수입니다.
∙ 수정된 FAQ를 적용할 경우 어시스턴트를 사용으로 설정해 주어야 하며, 새로운 설정으로 반영까지 일정 시간이 소요될 수 있습니다.`

export const FAQ_DIALOG_INFO_BOX_CONTENT = `∙ 자주 묻는 질문 유형에 따라 분류를 추가 또는 질문/답변에 대한 관리를 할 수 있습니다.
∙ 질문 유형 신규 등록 시 추가는 가능하나 삭제 및 수정은 불가하며, 동일한 분류명으로 추가는
ㅤ불가합니다.`
