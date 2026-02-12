/** API 부가정보 필드 → EXTRA_INFO_CHIPS key 매핑 (Y이면 해당 칩 selected) */
export const EXTRA_INFO_API_MAP = [
  { apiKey: 'MKTG_AGRMT_YN', chipKey: 'MARKETING_AGREE' },
  { apiKey: 'SMS_AGRMT_YN', chipKey: 'SMS' },
  { apiKey: 'APP_AGRMT_YN', chipKey: 'MARKETING_APP_AGREE' },
  { apiKey: 'ON_MEMB_YN', chipKey: 'ONLINE_STAFF' },
  { apiKey: 'HUSR_YN', chipKey: 'EMPLOYEE' }
]

export const EXTRA_INFO_CHIPS = [
  { key: 'MARKETING_AGREE', label: '마케팅 동의' },
  { key: 'SMS', label: 'SMS' },
  { key: 'MARKETING_APP_AGREE', label: '마케팅(APP) 동의' },
  { key: 'ONLINE_STAFF', label: '온라인 직원' },
  { key: 'EMPLOYEE', label: '임직원' }
]

/** 상담 내역 테이블 컬럼 (label, minWidth px, ratio) */
export const CONSULTATION_HISTORY_COLUMNS = [
  { label: '날짜', minWidth: 84, ratio: 84 },
  { label: '상담지점', minWidth: 62, ratio: 62 },
  { label: '상담사', minWidth: 62, ratio: 62 },
  { label: '상담 내용', minWidth: 0, ratio: 110 },
  { label: '채널', minWidth: 52, ratio: 52 },
  { label: '상세', minWidth: 56, ratio: 56 }
]

export const TICKET_HISTORY_COLUMNS = [
  { label: 'ID', minWidth: 62, ratio: 62 },
  { label: '제목', minWidth: 0, ratio: 100 },
  { label: '상태', minWidth: 56, ratio: 56 },
  { label: '채널', minWidth: 56, ratio: 56 },
  { label: '날짜', minWidth: 88, ratio: 88 },
  { label: '담당자', minWidth: 70, ratio: 70 }
]

export const CONSULTATION_RATIO_SUM = CONSULTATION_HISTORY_COLUMNS.reduce((acc, col) => acc + col.ratio, 0)
export const TICKET_RATIO_SUM = TICKET_HISTORY_COLUMNS.reduce((acc, col) => acc + col.ratio, 0)

/** 테이블 공통 스타일 */
export const TABLE_HEAD_CELL_SX = {
  fontWeight: 700,
  textAlign: 'center',
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  px: 0,
  height: '38px',
  maxHeight: 50
}

export const TABLE_BODY_CELL_SX = {
  borderColor: 'divider',
  textAlign: 'center',
  minWidth: 0,
  maxHeight: 50,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  px: 1
}

export const TABLE_EMPTY_CELL_SX = (height = 200) => ({
  height,
  py: 0,
  px: 0,
  borderColor: 'divider',
  verticalAlign: 'middle'
})

export const TABLE_EMPTY_BOX_SX = (withIcon = false) => ({
  display: 'flex',
  flexDirection: withIcon ? 'column' : 'row',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: '100%',
  color: 'text.secondary',
  ...(withIcon && { gap: '10px' })
})
