//* 톡 상담 자동 메시지 탭
export const MASKING_TOOLTIP_MSG = {
  description: `개인정보보호법 제10조(개인정보 표시 제한 보호 조치)에 따라 개인정보를 마스킹하여 표시 제한 조치를 취할 수 있습니다.
  ∙ 이름 : 가운데 * 처리, (홍**동 / 홍*동 / 홍*)
  ∙ 전화번호 : 끝 4자리 번호 * 처리 (02-123-**** / 010-1234-****)
  ∙ 이메일 : 끝 2자리 * 처리 (abc**@email.co.kr)
  ∙ 주소 : 끝 2자리 * 처리 (서울특별시 성동구 성수이로 24길 **)`
}

export const EXCEL_DOWNLOAD_TOOLTIP_MSG = {
  description: `엑셀 파일 다운로드시 비밀번호 입력을 통해서만 파일을 다운로드 할 수 있습니다.
  ∙ 전체 티켓
  ∙ 상담 내역
  ∙ 메시지 발송 내역
  ∙ 설문조사 통계
  ∙ 티켓 노트 내역 (AI 서비스 이용 시)`
}

// 자동 종료 시간 설정
export const AUTO_LOGOUT_TIME_OPTIONS = [
  { id: '1', name: '1시간' },
  { id: '6', name: '6시간' },
  { id: '12', name: '12시간' },
  { id: '24', name: '24시간' }
]
