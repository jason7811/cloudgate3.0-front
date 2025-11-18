/**
 * 설문조사 관련 상수 및 스타일 정의
 */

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

// 공통 스타일 정의
export const COMMON_STYLES = {
  questionInputBox: {
    width: '100%',
    border: 1,
    borderColor: 'customColors.inputBorder',
    borderRadius: '6px',
    pt: '24px',
    pb: '24px',
    px: 3,
    mt: '16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  questionTextField: {
    width: '864px',
    '& .MuiInputBase-root': {
      height: '56px'
    }
  },
  divider: {
    width: '864px',
    my: '16px'
  }
}
