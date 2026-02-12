/**
 * 표시/UI 유틸: 메시지 표시·파싱 + 채널 아이콘·평점 알림
 * - toDisplayMessage, getDisplayMessageSegments, getPreviewMediaType, parseMessageContent (getDisplayText 공통 활용)
 * - getChannelIcon, getRatingAlert
 */

function getDisplayText(raw) {
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw)
      if (typeof parsed === 'object' && parsed !== null && 'text' in parsed) return String(parsed.text)
    } catch {
      // ignore
    }
    return raw
  }
  if (typeof raw === 'object' && raw !== null && 'text' in raw) return String(raw.text)
  return String(raw ?? '')
}

export function toDisplayMessage(raw) {
  const text = getDisplayText(raw)
  return text.replace(/<\/?b>/gi, '').trim()
}

export function getDisplayMessageSegments(raw) {
  const text = getDisplayText(raw)
  if (!text) return []
  const segments = []
  const re = /<b>(.*?)<\/b>/gi
  let lastIndex = 0
  let m
  while ((m = re.exec(text)) !== null) {
    if (m.index > lastIndex) {
      const plain = text.slice(lastIndex, m.index).replace(/<\/?b>/gi, '')
      if (plain) segments.push({ text: plain, bold: false })
    }
    if (m[1]) segments.push({ text: m[1], bold: true })
    lastIndex = m.index + m[0].length
  }
  const tail = text.slice(lastIndex).replace(/<\/?b>/gi, '')
  if (tail) segments.push({ text: tail, bold: false })
  if (segments.length === 0 && text) segments.push({ text: text.replace(/<\/?b>/gi, ''), bold: false })
  return segments
}

const IMAGE_EXT = /\.(jpe?g|png|gif)(\?|$)/i
const VIDEO_EXT = /\.(mp4|mov)(\?|$)/i

export function getPreviewMediaType(raw, messageType) {
  if (messageType === 'PHOTO') return { type: 'image' }
  if (messageType === 'VIDEO') return { type: 'video' }
  let parsed
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw)
    } catch {
      return null
    }
  } else if (raw && typeof raw === 'object') {
    parsed = raw
  } else {
    return null
  }
  if (!parsed || typeof parsed !== 'object') return null
  const url = parsed.url || parsed.shortUrl || ''
  const urlStr = String(url)
  if (!urlStr || !urlStr.startsWith('http')) return null
  if (VIDEO_EXT.test(urlStr)) return { type: 'video' }
  if (IMAGE_EXT.test(urlStr)) return { type: 'image' }
  return null
}

/** getDisplayText와 동일한 파싱 로직 사용 */
export function parseMessageContent(contentStr) {
  return { text: getDisplayText(contentStr) }
}

export function getChannelIcon(channelName) {
  switch (channelName) {
    case 'WEB_CHAT':
      return '/images/icon/webchat_icon.svg'
    case 'KAKAO_COUNSEL':
    case 'KAKAO_TALK':
      return '/images/icon/kakao_counsel_icon.svg'
    case 'KAKAO_ALARM':
      return '/images/icon/kakao_alarm_icon.svg'
    case 'NAVER_TALK':
    case 'NAVER':
      return '/images/icon/naver_talk_icon.svg'
    case 'EMAIL':
      return '/images/icon/email_icon.svg'
    default:
      return '/images/icon/message_icon.svg'
  }
}

export function getRatingAlert(ratingAverage) {
  const num = ratingAverage !== undefined && ratingAverage !== null ? Number(ratingAverage) : null
  const valid = num !== null && !isNaN(num)
  if (!valid) return { hasAlert: false, alertColor: undefined }
  if (num === 0) return { hasAlert: true, alertColor: 'error' }
  if (num === 1 || num === 2) return { hasAlert: true, alertColor: 'warning' }
  return { hasAlert: false, alertColor: undefined }
}

/**
 * 전화번호 포맷: 11111111 → 010-1111-1111 (8자리면 010- 붙이고 중간에 -)
 */
export function formatPhoneNumber(value) {
  if (value == null || value === '') return ''
  const digits = String(value).replace(/\D/g, '')
  if (digits.length === 8) return `010-${digits.slice(0, 4)}-${digits.slice(4)}`
  if (digits.length === 11 && digits.startsWith('010')) return `010-${digits.slice(3, 7)}-${digits.slice(7)}`
  return value
}

/**
 * 상담 시간 포맷: YYYY-MM-DD HH:mm:ss → YYYY.MM.DD HH:mm
 */
export function formatConsultTime(dateStr) {
  if (!dateStr) return ''
  const s = String(dateStr).trim()
  if (!s) return ''
  return s.replace(/-/g, '.').slice(0, 16)
}

/**
 * 상담사 API 응답 정규화 (snake_case → camelCase, 여러 응답 형식 지원)
 */
export function normalizeAgent(agent) {
  if (!agent || typeof agent !== 'object') return null
  return {
    id: agent.id ?? agent.agentId ?? agent.agent_id,
    agentId: agent.agentId ?? agent.agent_id ?? agent.id,
    name: agent.name ?? agent.agentName ?? agent.agent_name ?? agent.loginId ?? '-',
    workingStatus:
      agent.workingStatus?.desc ?? agent.working_status?.desc ?? agent.workingStatus ?? agent.working_status ?? '-',
    assignChatRoomCt: agent.assignChatRoomCt ?? agent.assign_chat_room_ct ?? 0,
    activeChatRoomCt: agent.activeChatRoomCt ?? agent.active_chat_room_ct ?? 0,
    summaryWaitingChatRoomCt: agent.summaryWaitingChatRoomCt ?? agent.summary_waiting_chat_room_ct ?? 0,
    completeChatRoomCt: agent.completeChatRoomCt ?? agent.complete_chat_room_ct ?? 0,
    takeOverRoomCt: agent.takeOverRoomCt ?? agent.take_over_room_ct ?? 0
  }
}
