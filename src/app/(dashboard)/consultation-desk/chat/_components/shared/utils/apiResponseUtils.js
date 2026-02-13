/**
 * 상담데스크 API 응답 파싱 유틸 (목록/상세/금칙어 등)
 * - useLeftMenuController, useChatSectionController 등에서 공통 사용
 */

export const getListFromRes = (res, useContent = false) => {
  const data = res?.data
  const list = data?.data ?? (useContent ? data?.content : undefined) ?? data ?? []
  return Array.isArray(list) ? list : []
}

export const getTotalFromRes = (res, fallback = 0) => {
  const t = res?.data?.totalElements ?? fallback
  return typeof t === 'number' ? t : 0
}

export const getDetailFromRes = res => {
  const raw = res?.data
  return raw?.data ?? raw ?? null
}

export const getBanWordsFromRes = res => {
  const raw = res?.data
  const list = raw?.data ?? raw?.banWords ?? raw?.content ?? (Array.isArray(raw) ? raw : [])
  const arr = Array.isArray(list)
    ? list.map(w => (typeof w === 'string' ? w : (w?.word ?? w?.name ?? String(w))))
    : []
  return arr
}
