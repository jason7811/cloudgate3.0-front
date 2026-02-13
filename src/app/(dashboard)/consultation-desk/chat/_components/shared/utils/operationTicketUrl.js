/**
 * 상담데스크에서 operation/ticket 새 창 열기용 URL 생성
 * @param {Object} params
 * @param {string|number} params.brandId - 브랜드 ID
 * @param {string} params.callId - 채팅방/고객 식별자 (예: cgomni_ho_1491 또는 chatRoomId)
 * @param {'voice-text'|'purchase'} [params.view='voice-text'] - voice-text: 음성 텍스트 변환 내역, purchase: 구매 내역 상세 조회
 * @param {boolean} [params.hideCancel] - 취소 버튼 숨김 여부
 * @returns {string} 절대 경로 (쿼리 포함)
 */
export function getOperationTicketUrl({ brandId, callId, view = 'voice-text', hideCancel }) {
  if (brandId == null || callId == null) return ''
  const base = '/operation/ticket'
  const params = new URLSearchParams({
    brandId: String(brandId),
    callId: String(callId),
    view
  })
  if (hideCancel) {
    params.set('hideCancel', 'true')
  }
  return `${base}?${params.toString()}`
}
