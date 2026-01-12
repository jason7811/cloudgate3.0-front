import * as yup from 'yup'
// Config Imports
import themeConfig from '@configs/themeConfig'
import { Typography } from '@mui/material'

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
  <Typography variant='body2' color='primary.main'>
    ∙ 어시스턴트 변경 시 새로운 설정으로 반영되기까지 일정 시간이 소요될 수 있습니다.
  </Typography>
]

export const AI_FAQ_EDIT_LIST_INFO_BOX_CONTENT = `∙ FAQ 등록 시 고객 질문에 대한 추천 답변으로 설정할 수 있으며, 답변 채택 수는 추천 답변 중 가장 많이 선택한 답변 수입니다.
∙ 수정된 FAQ를 적용할 경우 어시스턴트를 사용으로 설정해 주어야 하며, 새로운 설정으로 반영까지 일정 시간이 소요될 수 있습니다.`

export const FAQ_DIALOG_INFO_BOX_CONTENT = `질문 유형 등록 시 추가는 가능하나 삭제/수정은 불가하며, 동일한 분류명으로 추가는 불가합니다.`

// FAQ 검증 스키마
export const faqSchema = yup.object().shape({
  category: yup.string().required('대분류를 선택해주세요.'),
  subCategory: yup.string().required('중분류를 선택해주세요.'),
  detailCategory: yup.string().required('소분류를 선택해주세요.'),
  question: yup.string().required('질문을 입력해주세요.'),
  answer: yup.string().required('답변을 입력해주세요.')
})

// "신규 추가" 옵션 값
export const NEW_CATEGORY_VALUE = '__NEW_CATEGORY__'
export const NEW_SUB_CATEGORY_VALUE = '__NEW_SUB_CATEGORY__'
export const NEW_DETAIL_CATEGORY_VALUE = '__NEW_DETAIL_CATEGORY__'

// 카테고리 타입 라벨 맵
export const CATEGORY_TYPE_LABELS = {
  category: '대',
  subCategory: '중',
  detailCategory: '소'
}

// 폼 기본값
export const DEFAULT_FORM_VALUES = {
  category: '',
  subCategory: '',
  detailCategory: '',
  question: '',
  answer: ''
}
