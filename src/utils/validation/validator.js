'use client'

import * as yup from 'yup'

/**
 * 공통 필드 검증 규칙들
 */
const COMMON_FIELDS = {
  email: yup
    .string()
    .required('이메일을 입력해주세요.')
    .matches(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, '이메일 형식이 잘못되었습니다.'),

  password: yup
    .string()
    .required('필수 입력 항목입니다.')
    .min(8, '영문/숫자/특수문자 조합(8자 이상)')
    .matches(
      /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}[^\s]*$/,
      '영문/숫자/특수문자 조합(8자 이상)'
    ),

  name: yup
    .string()
    .required('이름을 입력해주세요.')
    .matches(/^[ㄱ-ㅎ|가-힣|a-z|A-Z|0-9|]+$/, '한글, 영문, 숫자만 입력할 수 있습니다.'),

  // 브랜드명
  contentName: yup
    .string()
    .required('필수 입력 항목입니다.')
    .test('language-format', '모음+자음 조합으로 입력하세요.', function (value) {
      if (!value) return true // required가 별도로 처리되므로 빈 값은 통과

      // 한글이 포함된 경우 완성형 한글(가-힣)만 허용 (자음+모음 조합)
      const hasKorean = /[가-힣]/.test(value)

      if (hasKorean) {
        // 완성형 한글이 아닌 자음/모음 단독 입력 체크
        const hasInvalidKorean = /[ㄱ-ㅎㅏ-ㅣ]/.test(value)

        if (hasInvalidKorean) return false
      }

      return true
    })
    .matches(/^[가-힣a-zA-Z0-9\-_()\s]*$/, '한글, 영문, 숫자, -_, ()만 입력 가능합니다.'),

  phone: yup
    .string()
    .required('필수 입력 항목입니다.')
    .matches(/^[0-9]+$/, '숫자만 입력하세요.'),

  // URL 형식 검증
  url: yup.string().test('url-format', '올바른 URL 형식을 입력해주세요.', function (value) {
    if (!value || value.trim() === '') return true // 빈 값은 통과 (선택적 필드)
    const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/

    return urlPattern.test(value)
  }),

  // 사업자 등록번호 형식 검증 (예: 111-00-12345)
  businessRegistrationNumber: yup
    .string()
    .test('business-number-format', '사업자 등록번호 형식이 올바르지 않습니다. (예: 111-00-12345)', function (value) {
      if (!value || value.trim() === '') return true // 빈 값은 통과 (선택적 필드)

      return /^\d{3}-\d{2}-\d{5}$/.test(value)
    }),

  // 검색용 아이디 검증 (@로 시작)
  searchId: yup
    .string()
    .required('검색용 아이디를 입력해주세요.')
    .matches(/^@.+$/, '아이디 앞에 @를 필수로 입력해주세요.'),

  required: (message = '필수 입력 항목입니다.') => yup.string().required(message)
}

/** 이메일 형식 정규식 (로컬·도메인·TLD 영문·숫자·허용기호만, 한글 등 비허용) */
const EMAIL_REGEX =
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/

/**
 * 이메일 유효성 검사 (전역 사용)
 * @param {string} value - 검사할 값
 * @param {{ required?: boolean, message?: string }} [options] - required: true면 빈 값 시 에러 메시지 반환, message: 에러 메시지 (기본 '이메일 형식이 올바르지 않습니다.')
 * @returns {string} 유효하면 '', 아니면 에러 메시지
 */
export function validateEmail(value, options = {}) {
  const { required = false, message = '이메일 형식이 올바르지 않습니다.' } = options
  const trimmed = (value ?? '').trim()
  if (!trimmed) return required ? '이메일을 입력해주세요.' : ''
  return EMAIL_REGEX.test(trimmed) ? '' : message
}

/**
 * 통합된 검증 스키마들
 */
export const VALIDATION_SCHEMAS = {
  // 로그인 폼
  login: yup.object().shape({
    id: yup.string().required('아이디를 입력해주세요.'),
    password: COMMON_FIELDS.password
  }),

  // 비밀번호 변경 폼
  changePassword: yup.object().shape({
    currentPassword: COMMON_FIELDS.password,
    newPassword: COMMON_FIELDS.password.test(
      'password-match',
      '현재 비밀번호와 동일합니다. 다른 비밀번호를 입력하세요.',
      function (value, context) {
        const currentPassword = context.parent.currentPassword

        return value !== currentPassword
      }
    ),
    confirmPassword: yup
      .string()
      .required('확인을 위해 새 비밀번호를 다시 입력하세요.')
      .oneOf([yup.ref('newPassword'), null], '새 비밀번호가 일치하지 않습니다.')
  }),

  // 회원 초대 이메일 폼
  email: yup.object().shape({
    email: COMMON_FIELDS.email
  }),

  // 프로필 정보 폼
  profile: yup.object().shape({
    name: COMMON_FIELDS.name,
    phone: COMMON_FIELDS.phone,
    email: COMMON_FIELDS.email
  }),

  // 브랜드 생성 폼
  contentName: yup.object().shape({
    contentName: COMMON_FIELDS.contentName
  }),

  // 기본 설정 폼
  baseSetting: yup.object().shape({
    contentName: COMMON_FIELDS.contentName,
    ticketId: COMMON_FIELDS.contentName,
    homepageUrl: COMMON_FIELDS.url,
    businessRegistrationNumber: COMMON_FIELDS.businessRegistrationNumber
  }),

  // 카카오톡 상담톡 연동 폼
  kakaoCounsel: yup.object().shape({
    kakaoCounselChannelId: COMMON_FIELDS.searchId
  }),

  // 카카오톡 알림톡 연동 폼
  kakaoAlarm: yup.object().shape({
    kakaoAlarmChannelId: COMMON_FIELDS.searchId,
    kakaoAlarmChannelPhoneNumber: COMMON_FIELDS.phone
  }),

  // 문자 메시지 연동 폼
  message: yup.object().shape({
    certificateFile: yup
      .mixed()
      .test('file-required', '통신서비스 이용 증명원을 첨부해주세요.', value => value !== null && value !== undefined),
    businessFile: yup
      .mixed()
      .test(
        'file-required',
        '사업자 등록증 또는 재직증명서를 첨부해주세요.',
        value => value !== null && value !== undefined
      ),
    senderNumbers: yup
      .array()
      .of(
        yup.string().test('phone-format', '숫자만 입력해주세요.', value => {
          if (!value || value.trim() === '') return true // 빈 값은 허용

          return /^[0-9]+$/.test(value)
        })
      )
      .max(3, '최대 3개까지 등록 가능합니다.'),
    optOutNumber: yup.string().required('수신거부 번호 사용 여부를 선택해주세요.'),
    optOutNumbers: yup
      .array()
      .of(
        yup.string().test('phone-format', '숫자만 입력해주세요.', value => {
          if (!value || value.trim() === '') return true // 빈 값은 허용

          return /^[0-9]+$/.test(value)
        })
      )
      .max(3, '최대 3개까지 등록 가능합니다.')
      .when('optOutNumber', {
        is: 'yes',
        then: schema =>
          schema.test('at-least-one', '최소 1개의 수신거부 번호가 필요합니다.', value => {
            if (!value || !Array.isArray(value)) return false

            return value.some(num => num && num.trim() !== '')
          }),
        otherwise: schema => schema
      })
  }),

  // 네이버톡톡 연동 폼
  naverTalk: yup.object().shape({
    naverTalkAccountId: yup.string().required('톡톡 계정 ID를 입력해주세요.'),
    naverTalkApiKey: yup.string().required('보내기 API 키를 입력해주세요.'),
    naverTalkWebhookUrl: COMMON_FIELDS.url
  })
}

// 기존 호환성을 위한 기본 export
export default VALIDATION_SCHEMAS
