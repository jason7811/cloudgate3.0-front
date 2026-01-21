/**
 * 경로를 한글 텍스트로 변환하는 일반 유틸리티 함수
 * @param {string} pathname - 현재 경로
 * @param {Object} params - URL 파라미터
 * @param {string} tabParam - 쿼리 파라미터의 tab 값
 * @param {Function} getBrandPathLabels - 브랜드 경로 라벨을 가져오는 함수 (선택사항)
 * @param {Object} brandConfig - 브랜드 설정 (brandName, tabBoxData, brandLabel 등)
 * @returns {Array} 경로 라벨 배열
 */
export const getPathLabels = (pathname, params, tabParam, getBrandPathLabels, brandConfig) => {
  const segments = pathname.split('/').filter(Boolean)
  const labels = []

  // 브랜드 경로인 경우
  if (segments[0] === 'brand' && brandConfig && getBrandPathLabels) {
    return getBrandPathLabels(
      segments,
      params,
      brandConfig?.brandName,
      tabParam,
      brandConfig?.tabBoxData,
      brandConfig?.additionalData
    )
  }

  // 일반 경로 매핑
  const pathMap = {
    dashboard: '대시보드',
    'consultation-desk': '상담데스크',
    'consultation-analysis': '상담 분석',
    'member-management': '회원 관리',
    security: '보안 관리',
    chat: '채팅',
    ticket: '티켓',
    tickets: '티켓',
    'my-tickets': '나에게 할당된 티켓',
    'all-tickets': '전체 티켓',
    messages: '메시지',
    send: '메시지 발송',
    templates: '메시지 템플릿',
    history: '메시지 발송 내역',
    'performance-analysis': '성과 분석',
    'survey-analysis': '설문조사 분석',
    'report-analysis': '리포트 분석',
    accounts: '계정 관리',
    roles: '역할 관리',
    attendance: '상담사 근태 관리',
    register: '상담 유형 등록'
  }

  // 경로 세그먼트를 순회하며 매핑
  segments.forEach((segment, index) => {
    // 동적 라우트 파라미터나 숫자 ID는 건너뛰기
    if (/^\d+$/.test(segment) || segment.startsWith('[') || segment.includes('[')) {
      return
    }

    // 매핑된 세그먼트 추가
    if (pathMap[segment]) {
      labels.push(pathMap[segment])
    }
  })

  return labels
}
