/**
 * 상담데스크에서 operation/ticket 새 창 열기용 URL 생성
 * @param {Object} params
 * @param {string|number} params.brandId - 브랜드 ID
 * @param {string} params.displayId - 채팅방/고객 식별자 (예: cgomni_ho_1491 또는 chatRoomId)
 * @param {boolean} [params.hideCancel=true] - 취소 버튼 숨김 여부
 * @param {'voice-text'|'purchase'} [params.view='voice-text'] - voice-text: 음성 텍스트 변환 내역, purchase: 구매 내역 상세 조회
 * @returns {string} 절대 경로 (쿼리 포함)
 */
export function getOperationTicketUrl({ brandId, displayId, hideCancel = true, view = 'voice-text' }) {
  if (brandId == null || displayId == null) return ''
  const base = '/operation/ticket'
  const params = new URLSearchParams({
    brandId: String(brandId),
    displayId: String(displayId),
    hideCancel: hideCancel ? 'true' : 'false',
    view
  })
  return `${base}?${params.toString()}`
}
