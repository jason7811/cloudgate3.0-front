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
  brandName: yup
    .string()
    .required('필수 입력 항목입니다.')
    .test('korean-format', '모음+자음 조합으로 입력하세요.', function (value) {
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
    .required('전화번호를 입력해주세요.')
    .matches(/^[0-9]+$/, '숫자만 입력하세요.'),

  required: (message = '필수 입력 항목입니다.') => yup.string().required(message)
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
  brandName: yup.object().shape({
    brandName: COMMON_FIELDS.brandName
  })
}

// 기존 호환성을 위한 기본 export
export default VALIDATION_SCHEMAS
