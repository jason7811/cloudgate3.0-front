import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/ko'

dayjs.extend(relativeTime)
dayjs.locale('ko')

/** 상태 코드 → UI 라벨 (단일 출처) */
export function mapStatusToLabel(status) {
  const statusMap = {
    ASSIGN: '할당',
    ACTIVE: '상담중',
    HOLD: '보류중',
    SUMMARY_WAITING: '후처리',
    COMPLETED: '완료',
    TAKE_OVER_ROOM: '이관',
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

    brandName: brand?.name ?? '-',

    customerName: customer?.name,

    categoryName: category?.displayName || '분류 없음',

    previewText: lastMessageInfo?.content || category?.categoryDescription || '메시지가 없습니다.',
    lastMessageType: lastMessageInfo?.messageType,

    requestTime,

    lastMessageTime,

    relativeTime: lastMessageTime ? dayjs(lastMessageTime).fromNow() : undefined,

    status,

    statusLabel: mapStatusToLabel(status),

    agentName: afterAgent?.name || agent?.name || undefined,

    hasNewMessage: Boolean(newMessage),

    ratingAverage: customer?.ratingAverage,

    channelName: moduleChannel?.channelName.code || '-',

    userKey: customer?.userKey || '-'
  }
}
