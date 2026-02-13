// 검색 필터 선택 옵션
export const SEARCH_FILTER_OPTIONS = [
  { id: 'userKey', name: '유저키' },
  { id: 'name', name: '이름' },
  { id: 'content', name: '상담 내용' },
  { id: 'counselor', name: '상담사' },
  { id: 'contact', name: '연락처' }
]

// 필터 메뉴 옵션
export const FILTER_MENU_OPTIONS = [
  { id: 'waiting', name: '대기중' },
  { id: 'assign', name: '할당중' },
  { id: 'active', name: '상담중' },
  { id: 'hold', name: '보류중' },
  { id: 'summary_waiting', name: '후처리' },
  { id: 'completed', name: '상담 완료' },
  { id: 'take_over_room', name: '상담 이관' }
]

// ---- LeftMenu 채팅방 목록 API / 탭 / 페이지네이션 ----

/** /api/v2/chat-rooms/for-operation 상태별 채팅방 목록에 사용하는 상태값 */
export const MAIN_API_STATUS = ['ASSIGN', 'ACTIVE', 'HOLD', 'TAKE_OVER_ROOM', 'WAITING']

/** 메인 API 페이지 크기 */
export const PAGE_SIZE = 20

/** /api/v2/chat-rooms/for-operation/summary → UI 탭 키 : API status 값 */
export const SUMMARY_API_STATUS_MAP = { SUMMARY_WAITING: 'WAIT', COMPLETED: 'COMPLETED' }

/** 전체 탭 API 호출 시 statuses 파라미터 (isAll=true, isPage=true) */
export const ALL_TAB_STATUSES = 'ASSIGN,ACTIVE,WAITING,HOLD,SUMMARY_WAITING,COMPLETED,TAKE_OVER_ROOM'

/** 전체 탭 페이지 크기 */
export const ALL_TAB_PAGE_SIZE = 20

/** 검색 필터 id → API searchType */
export const SEARCH_TYPE_MAP = {
  userKey: 'USER_KEY',
  name: 'NAME',
  content: 'CONTENT',
  counselor: 'COUNSELOR',
  contact: 'CONTACT'
}

/**
 * LeftMenu에서 사용하는 모든 탭/리스트 키 (단일 출처)
 * - TAKE_OVER_ROOM: 서버 값. 이관 받은 상담사 쪽 목록 (TAKE_OVER_CHAT_ROOM 시 추가)
 * - TRANSFER: UI 전용. 이관 보낸 상담사 쪽 목록 (CHAT_ROOM_STATUS_UPDATE TAKE_OVER_ROOM 시 agent.id === agentId 이면 추가)
 * - 후처리 탭: SUMMARY_WAITING + TAKE_OVER_ROOM 중 agent.id !== agentId 인 건 (다른 사람이 보는 이관 후 후처리)
 */
export const TAB_VALUES = [
  'all',
  'ASSIGN',
  'ACTIVE',
  'HOLD',
  'SUMMARY_WAITING',
  'COMPLETED',
  'TAKE_OVER_ROOM',
  'TRANSFER',
  'WAITING'
]

/** 탭별 채팅 목록 초기값 (빈 배열) */
export const INITIAL_CHAT_LIST_BY_STATUS = Object.fromEntries(TAB_VALUES.map(k => [k, []]))

/** 탭별 totalElements 초기값 (0) */
export const INITIAL_TOTAL_ELEMENTS_BY_STATUS = Object.fromEntries(TAB_VALUES.map(k => [k, 0]))

/** 탭별 페이지 초기값 (1) */
export const INITIAL_PAGE_BY_STATUS = Object.fromEntries(TAB_VALUES.map(k => [k, 1]))

/** 탭별 hasMore 초기값 (false) */
export const INITIAL_HAS_MORE_BY_STATUS = Object.fromEntries(TAB_VALUES.map(k => [k, false]))

/** 탭별 loadingMore 초기값 (false) */
export const INITIAL_LOADING_MORE_BY_STATUS = Object.fromEntries(TAB_VALUES.map(k => [k, false]))

/** 상태 탭 표시용 (value, label) - count/badge는 LeftMenu에서 주입 */
export const STATUS_TAB_ITEMS = [
  { value: 'all', label: '전체' },
  { value: 'ASSIGN', label: '할당' },
  { value: 'ACTIVE', label: '상담중' },
  { value: 'HOLD', label: '보류' },
  { value: 'SUMMARY_WAITING', label: '후처리' },
  { value: 'COMPLETED', label: '완료' },
  { value: 'TAKE_OVER_ROOM', label: '이관' }
]

/** 상태별 Chip/텍스트 색상 (ChatNavbar 등 공통) */
export const STATUS_COLOR_MAP = {
  ACTIVE: 'success.main',
  HOLD: 'info.main',
  SUMMARY_WAITING: 'warning.main'
}

/** 필터 메뉴 id → API status 값 (filterByStatusFilter 단일 출처) */
export const FILTER_ID_TO_STATUS = {
  waiting: 'WAITING',
  assign: 'ASSIGN',
  active: 'ACTIVE',
  hold: 'HOLD',
  summary_waiting: 'SUMMARY_WAITING',
  completed: 'COMPLETED',
  take_over_room: 'TAKE_OVER_ROOM'
}
