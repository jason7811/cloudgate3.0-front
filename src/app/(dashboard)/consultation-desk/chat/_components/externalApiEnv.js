import { getCustomerInfoDirect } from '@/api/externalApiDirect'
import { getCustomerInfo } from '@/api/externalApi'

/**
 * 상담데스크 외부 API 클라이언트 선택
 *
 * - 'local': externalApiDirect — 로컬에서 tess.himart.co.kr 직접 호출 (CORS/테스트용)
 * - 'deploy': externalApi — 배포 시 상대경로 /aichatapi, 서버 프록시 경유
 *
 * 배포 시 이 값을 'deploy'로 바꾸면 됨.
 */
export const EXTERNAL_API_ENV = 'local' // 'local' | 'deploy'

/**
 * 환경에 따라 고객 정보 API 호출
 * @param {string} custId - 고객 ID
 * @returns {Promise} 고객 정보 (data 배열 등)
 */
export async function getCustomerInfoForChat(custId) {
  if (EXTERNAL_API_ENV === 'local') {
    return getCustomerInfo(custId)
  }
  return getCustomerInfoDirect(custId)
}
