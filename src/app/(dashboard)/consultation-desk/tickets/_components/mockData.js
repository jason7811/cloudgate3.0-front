// 티켓 샘플 데이터
export const mockTicketData = [
  {
    id: 'TICKET-001',
    branchName: '강남점',
    channel: '카카오톡',
    priority: '높음',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['배송', '설치', '배송 단계배송단계배송단계배송단계배송단계배송단계배송단계'],
      type: '배송 지연 문의'
    },
    customerName: '홍길동',
    customerPhone: '010-1234-5678',
    assignee: '김담당',
    requestDate: '2024-01-10 09:15:30',
    updatedAt: '2024-01-12 10:30:15',
    memo: '긴급 처리 필요',
    tags: ['긴급', '문의']
  },
  {
    id: 'TICKET-002',
    branchName: '서초점',
    channel: '웹채팅',
    priority: '보통',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['상품', '재고', '재고 확인'],
      type: '재고 문의'
    },
    customerName: '이영희',
    customerPhone: '010-2345-6789',
    assignee: '박담당',
    requestDate: '2024-01-11 14:20:45',
    updatedAt: '2024-01-13 09:15:20',
    memo: '배송 지연으로 인한 고객 불만',
    tags: ['불만']
  },
  {
    id: 'TICKET-003',
    branchName: '강남점',
    channel: '전화',
    priority: '낮음',
    status: {
      code: 'INACTIVE',
      desc: '비활성'
    },
    consultationType: {
      category: ['교환', '반품', '교환 처리'],
      type: '사이즈 교환 요청'
    },
    customerName: '김철수',
    customerPhone: '010-3456-7890',
    assignee: '최담당',
    requestDate: '2024-01-09 11:30:15',
    updatedAt: '2024-01-13 16:45:30',
    memo: '사이즈 교환 완료',
    tags: ['교환/반품']
  },
  {
    id: 'TICKET-004',
    branchName: '송파점',
    channel: '이메일',
    priority: '높음',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['환불', '처리', '환불 단계'],
      type: '환불 요청'
    },
    customerName: '정수진',
    customerPhone: '010-4567-8901',
    assignee: '김담당',
    requestDate: '2024-01-12 16:45:20',
    updatedAt: '2024-01-13 14:20:45',
    memo: '상품 불량으로 인한 환불 요청',
    tags: ['긴급', '교환/반품']
  },
  {
    id: 'TICKET-005',
    branchName: '강남점',
    channel: '카카오톡',
    priority: '보통',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['상품', '추천', '상품 추천'],
      type: '상품 추천 문의'
    },
    customerName: '박민수',
    customerPhone: '010-5678-9012',
    assignee: '이담당',
    requestDate: '2024-01-13 10:25:50',
    updatedAt: '2024-01-13 11:30:15',
    memo: '생일 선물 추천 요청',
    tags: ['문의', '칭찬']
  },
  {
    id: 'TICKET-006',
    branchName: '서초점',
    channel: '웹채팅',
    priority: '낮음',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['회원', '가입', '회원 가입'],
      type: '회원가입 문의'
    },
    customerName: '최지영',
    customerPhone: '010-6789-0123',
    assignee: '박담당',
    requestDate: '2024-01-13 08:10:30',
    updatedAt: '2024-01-13 15:00:20',
    memo: '회원가입 절차 안내',
    tags: ['문의']
  },
  {
    id: 'TICKET-007',
    branchName: '송파점',
    channel: '전화',
    priority: '높음',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['주문', '취소', '주문 취소'],
      type: '주문 취소 요청'
    },
    customerName: '강호영',
    customerPhone: '010-7890-1234',
    assignee: '김담당',
    requestDate: '2024-01-13 13:40:25',
    updatedAt: '2024-01-13 17:10:30',
    memo: '주문 후 즉시 취소 요청',
    tags: ['긴급', '교환/반품']
  },
  {
    id: 'TICKET-008',
    branchName: '강남점',
    channel: '카카오톡',
    priority: '보통',
    status: {
      code: 'INACTIVE',
      desc: '비활성'
    },
    consultationType: {
      category: ['서비스', '만족도', '서비스 평가'],
      type: '서비스 만족도'
    },
    customerName: '윤서연',
    customerPhone: '010-8901-2345',
    assignee: '최담당',
    requestDate: '2024-01-10 15:55:10',
    updatedAt: '2024-01-12 13:20:45',
    memo: '서비스 만족도 조사',
    tags: ['칭찬']
  },
  {
    id: 'TICKET-009',
    branchName: '서초점',
    channel: '이메일',
    priority: '낮음',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['쿠폰', '사용', '쿠폰 사용'],
      type: '쿠폰 사용 문의'
    },
    customerName: '임동혁',
    customerPhone: '010-9012-3456',
    assignee: '이담당',
    requestDate: '2024-01-13 12:15:40',
    updatedAt: '2024-01-13 10:45:20',
    memo: '쿠폰 사용 방법 안내',
    tags: ['문의']
  },
  {
    id: 'TICKET-010',
    branchName: '송파점',
    channel: '웹채팅',
    priority: '높음',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['불만', '접수', '불만 처리'],
      type: '상품 불만 접수'
    },
    customerName: '한소희',
    customerPhone: '010-0123-4567',
    assignee: '박담당',
    requestDate: '2024-01-13 09:30:55',
    updatedAt: '2024-01-13 16:30:15',
    memo: '상품 품질에 대한 불만 접수',
    tags: ['불만', '긴급']
  },
  {
    id: 'TICKET-011',
    branchName: '강남점',
    channel: '전화',
    priority: '보통',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['배송', '주소', '주소 변경'],
      type: '배송 주소 변경'
    },
    customerName: '오준호',
    customerPhone: '010-1234-5679',
    assignee: '김담당',
    requestDate: '2024-01-13 14:20:30',
    updatedAt: '2024-01-13 09:00:15',
    memo: '배송 주소 변경 요청',
    tags: ['문의']
  },
  {
    id: 'TICKET-012',
    branchName: '서초점',
    channel: '카카오톡',
    priority: '낮음',
    status: {
      code: 'INACTIVE',
      desc: '비활성'
    },
    consultationType: {
      category: ['포인트', '적립', '포인트 적립'],
      type: '포인트 적립 문의'
    },
    customerName: '신유진',
    customerPhone: '010-2345-6780',
    assignee: '최담당',
    requestDate: '2024-01-11 11:45:20',
    updatedAt: '2024-01-12 14:15:30',
    memo: '포인트 적립 확인 완료',
    tags: ['문의']
  },
  {
    id: 'TICKET-013',
    branchName: '송파점',
    channel: '이메일',
    priority: '높음',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['결제', '오류', '결제 처리'],
      type: '결제 오류 문의'
    },
    customerName: '조성민',
    customerPhone: '010-3456-7891',
    assignee: '이담당',
    requestDate: '2024-01-13 17:30:10',
    updatedAt: '2024-01-13 12:20:45',
    memo: '결제 오류로 인한 문의',
    tags: ['긴급', '문의']
  },
  {
    id: 'TICKET-014',
    branchName: '강남점',
    channel: '웹채팅',
    priority: '보통',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['상품', '재고', '재고 확인'],
      type: '상품 재고 문의'
    },
    customerName: '배수진',
    customerPhone: '010-4567-8902',
    assignee: '박담당',
    requestDate: '2024-01-13 08:50:15',
    updatedAt: '2024-01-13 15:30:15',
    memo: '특정 상품 재고 확인 요청',
    tags: ['문의']
  },
  {
    id: 'TICKET-015',
    branchName: '서초점',
    channel: '전화',
    priority: '낮음',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['이벤트', '참여', '이벤트 참여'],
      type: '이벤트 참여 문의'
    },
    customerName: '류현우',
    customerPhone: '010-5678-9013',
    assignee: '김담당',
    requestDate: '2024-01-13 16:05:45',
    updatedAt: '2024-01-13 11:10:30',
    memo: '이벤트 참여 방법 안내',
    tags: ['문의']
  },
  {
    id: 'TICKET-016',
    branchName: '서초점',
    channel: '전화',
    priority: '낮음',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['이벤트', '참여', '이벤트 참여'],
      type: '이벤트 참여 문의'
    },
    customerName: '류현우',
    customerPhone: '010-5678-9013',
    assignee: '김담당',
    requestDate: '2024-01-13 16:05:45',
    updatedAt: '2024-01-13 11:10:30',
    memo: '이벤트 참여 방법 안내',
    tags: ['문의']
  },
  {
    id: 'TICKET-017',
    branchName: '서초점',
    channel: '전화',
    priority: '낮음',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['이벤트', '참여', '이벤트 참여'],
      type: '이벤트 참여 문의'
    },
    customerName: '류현우',
    customerPhone: '010-5678-9013',
    assignee: '김담당',
    requestDate: '2024-01-13 16:05:45',
    updatedAt: '2024-01-13 11:10:30',
    memo: '이벤트 참여 방법 안내',
    tags: ['문의']
  },
  {
    id: 'TICKET-018',
    branchName: '서초점',
    channel: '전화',
    priority: '낮음',
    status: {
      code: 'ACTIVE',
      desc: '활성'
    },
    consultationType: {
      category: ['이벤트', '참여', '이벤트 참여'],
      type: '이벤트 참여 문의'
    },
    customerName: '류현우',
    customerPhone: '010-5678-9013',
    assignee: '김담당',
    requestDate: '2024-01-13 16:05:45',
    updatedAt: '2024-01-13 11:10:30',
    memo: '이벤트 참여 방법 안내',
    tags: ['문의']
  }
]
