import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/ko'

dayjs.extend(relativeTime)
dayjs.locale('ko')

/** 상태 코드 → UI 라벨 (단일 출처). TRANSFER=이관 보낸, TAKE_OVER_ROOM=이관 받은, 둘 다 '이관' 탭 표시 */
export function mapStatusToLabel(status) {
  const statusMap = {
    ASSIGN: '할당',
    ACTIVE: '상담중',
    HOLD: '보류중',
    SUMMARY_WAITING: '후처리',
    COMPLETED: '완료',
    TAKE_OVER_ROOM: '이관',
    TRANSFER: '이관',
    WAITING: '대기중'
  }
  return statusMap[status] || status || '대기중'
}

export function mapChatToListItem(chat) {
  const {
    chatRoomId,
    brand,
    customer,
    category,
    status,
    agent,
    afterAgent,
    beforeAgent,
    requestTime,
    lastMessageInfo,
    newMessage,
    moduleChannel
  } = chat || {}

  const lastMessageTime = lastMessageInfo?.createDate

  return {
    id: chatRoomId,

    // 아바타: 브랜드 아이콘 > 없음
    avatarUrl: brand?.brandIcon || undefined,

    brandId: brand?.id ?? undefined,
    brandName: brand?.name ?? '-',

    customerName: customer?.name,

    categoryName: category?.categoryKey || '분류 없음',

    previewText: lastMessageInfo?.content || category?.categoryDescription || '메시지가 없습니다.',
    lastMessageType: lastMessageInfo?.messageType,

    requestTime,

    lastMessageTime,

    relativeTime: lastMessageTime ? dayjs(lastMessageTime).fromNow() : undefined,

    status,

    statusLabel: mapStatusToLabel(status),

    agentName: agent?.name || undefined,
    agentId: agent?.id ?? undefined,

    // 이관 탭: (from) = beforeAgent.name, (to) = afterAgent.name (ChatCard에서 data.beforeAgent/data.afterAgent 사용)
    beforeAgent: beforeAgent ?? undefined,
    afterAgent: afterAgent ?? undefined,
    takeOverFromName: beforeAgent?.name ?? agent?.name,
    takeOverToName: afterAgent?.name,
    takeOverFromAgentId: beforeAgent?.id ?? agent?.id,
    // 이관/후처리 받은 건: API가 afterAgent를 안 주면 agent가 현재 상담사(받은 사람)이므로 agent.id로 보정
    takeOverToAgentId:
      afterAgent?.id ?? (status === 'TAKE_OVER_ROOM' || status === 'SUMMARY_WAITING' ? agent?.id : undefined),

    hasNewMessage: Boolean(newMessage),

    ratingAverage: customer?.ratingAverage,

    channelName: moduleChannel?.channelName.code || '-',

    userKey: customer?.userKey || '-'
  }
}
