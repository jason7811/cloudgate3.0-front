// Config Imports
import themeConfig from '@configs/themeConfig'

export const BRAND_MANAGER_TAB_TITLE = {
  'default setting': {
    title: '기본 설정',
    subtitle: `서비스를 시작하기 전 ${themeConfig.brandLabel}의 기본 정보를 설정할 수 있습니다.`
  },
  'counsel notification': {
    title: '상담 공지사항',
    subtitle: `${themeConfig.brandLabel}별 공지사항을 관리합니다.`
  }
}

/* 상담 공지사항 */

// General Setting 사업자 등록증 최대 파일 크기 2MB
export const MAX_FILE_SIZE_MB = 2

// 스케줄 요일 설정
export const SCHEDULE_ITEM = {
  id: 'week',
  label: '사용 설정',
  data: [
    { id: 'mon', name: '월' },
    { id: 'tue', name: '화' },
    { id: 'wed', name: '수' },
    { id: 'thu', name: '목' },
    { id: 'fri', name: '금' },
    { id: 'sat', name: '토' },
    { id: 'sun', name: '일' }
  ]
}

// 공지사항 분류 옵션
export const CATEGORY_OPTIONS = ['공지', '이벤트', '기타']

// 상담 대기 안내 설정
export const WAITING_GUIDE_ENABLED_TOOLTIP_CONTENTS = `∙ 사용으로 설정 시 대기 인원이 있을 경우에만 안내 메시지가 전송됩니다.\n∙ 메시지는 기본 메시지로 제공되며, 변경은 할 수 없습니다.`

/* 지점 관리 기본 설정 */

// 고객 본인 인증 설정 툴팁 내용
export const VERIFICATION_SETTING_TOOLTIP_CONTENTS = '알림톡으로 인증번호 발송 실패 시 메시지 (SMS/LMS)로 대체 발송'
