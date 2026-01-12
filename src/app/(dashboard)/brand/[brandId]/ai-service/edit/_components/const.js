import * as yup from 'yup'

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

