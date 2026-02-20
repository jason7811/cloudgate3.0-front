/**
 * 상담데스크에서 operation/ticket 새 창 열기용 URL 생성
 * @param {Object} params
 * @param {string|number} [params.brandId] - 브랜드 ID (voice-text, purchase 시 필요)
 * @param {string} [params.callId] - 채팅방/고객 식별자 (voice-text, purchase 시 필요)
 * @param {'voice-text'|'purchase'|'salesTalk'} [params.view='voice-text'] - voice-text: 음성 텍스트 변환 내역, purchase: 구매 내역 상세 조회, salesTalk: 세일즈톡
 * @param {string|number} [params.prdId] - 상품 ID (salesTalk 시 필요)
 * @param {boolean} [params.hideCancel] - 취소 버튼 숨김 여부
 * @returns {string} 절대 경로 (쿼리 포함)
 */
export function getOperationTicketUrl({ brandId, callId, view = 'voice-text', prdId, hideCancel }) {
  const base = '/operation/ticket'
  if (view === 'salesTalk') {
    if (prdId == null) return ''
    const params = new URLSearchParams({ view: 'salesTalk', prdId: String(prdId) })
    return `${base}?${params.toString()}`
  }
  if (brandId == null || callId == null) return ''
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
