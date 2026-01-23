// 지점 목록
export const brandList = [
  { id: '1', name: '강남점' },
  { id: '2', name: '서초점' },
  { id: '3', name: '송파점' }
]

// 인입채널 목록
export const channelList = [
  { id: 'talk', name: '톡' },
  { id: 'chatbot', name: '챗봇' },
  { id: 'memo', name: '메모' },
  { id: 'message', name: '메시지' }
]

// 티켓 상태 목록
export const ticketStatusList = [
  { id: 'active', name: '활성' },
  { id: 'inactive', name: '비활성' },
  { id: 'resolved', name: '해결' },
  { id: 'pending', name: '보류' }
]

// 우선순위 목록
export const priorityList = [
  { id: 'emergency', name: '긴급' },
  { id: 'high', name: '높음' },
  { id: 'medium', name: '보통' },
  { id: 'low', name: '낮음' }
]

// 태그 목록
export const tagList = [
  { id: '1', name: '긴급' },
  { id: '2', name: '문의' },
  { id: '3', name: '불만' },
  { id: '4', name: '칭찬' }
]

// 상담유형 목록
export const consultationTypeList = [
  { id: '1', name: '상품문의' },
  { id: '2', name: '배송문의' },
  { id: '3', name: '교환/반품' },
  { id: '4', name: '기타' }
]

// 담당자 목록
export const assigneeList = [
  { id: '1', name: '김담당', isActive: true },
  { id: '2', name: '이담당', isActive: true },
  { id: '3', name: '박담당', isActive: true },
  { id: '4', name: '최담당', isActive: true },
  { id: '5', name: '정담당', isActive: false },
  { id: '6', name: '강담당', isActive: false }
]

// 담당자 타입 목록
export const assigneeTypeList = [
  { id: 'active', name: '활성 멤버' },
  { id: 'inactive', name: '비활성 멤버' }
]
