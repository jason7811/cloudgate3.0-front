/**
 * FAQ 카테고리 데이터
 * mockData.js의 실제 FAQ 데이터에서 사용 중인 카테고리 구조
 */

// 대분류 옵션
export const categoryOptions = [
  { id: 'product', name: '제품 문의' },
  { id: 'order', name: '주문/결제' },
  { id: 'delivery', name: '배송' },
  { id: 'exchange', name: '교환/반품' },
  { id: 'as', name: 'A/S' }
]

// 중분류 옵션 (대분류별)
export const subCategoryOptions = {
  product: [
    { id: 'appliance', name: '가전제품' },
    { id: 'daily', name: '생활용품' },
    { id: 'furniture', name: '가구' },
    { id: 'digital', name: '디지털' }
  ],
  order: [
    { id: 'payment', name: '결제' },
    { id: 'order', name: '주문' }
  ],
  delivery: [{ id: 'info', name: '배송 안내' }],
  exchange: [
    { id: 'return', name: '반품' },
    { id: 'exchange', name: '교환' }
  ],
  as: [
    { id: 'repair', name: '수리' },
    { id: 'warranty', name: '보증' }
  ]
}

// 소분류 옵션 (중분류별)
export const detailCategoryOptions = {
  // 가전제품
  appliance: [
    { id: 'refrigerator', name: '냉장고' },
    { id: 'washer', name: '세탁기' },
    { id: 'aircon', name: '에어컨' },
    { id: 'tv', name: 'TV' },
    { id: 'microwave', name: '전자레인지' },
    { id: 'vacuum', name: '청소기' },
    { id: 'airpurifier', name: '공기청정기' },
    { id: 'ricecooker', name: '전기밥솥' }
  ],

  // 생활용품
  daily: [
    { id: 'cleaning', name: '청소용품' },
    { id: 'diet', name: '다이어트' },
    { id: 'health', name: '건강용품' }
  ],

  // 가구
  furniture: [
    { id: 'bed', name: '침대' },
    { id: 'sofa', name: '소파' }
  ],

  // 디지털
  digital: [
    { id: 'laptop', name: '노트북' },
    { id: 'tablet', name: '태블릿' },
    { id: 'smartphone', name: '스마트폰' },
    { id: 'earphone', name: '이어폰' }
  ],

  // 결제
  payment: [
    { id: 'method', name: '결제 방법' },
    { id: 'discount', name: '할인' },
    { id: 'installment', name: '할부' }
  ],

  // 주문
  order: [
    { id: 'cancel', name: '주문 취소' },
    { id: 'change', name: '주문 변경' },
    { id: 'confirm', name: '주문 확인' }
  ],

  // 배송 안내
  info: [
    { id: 'schedule', name: '배송 일정' },
    { id: 'fee', name: '배송비' },
    { id: 'tracking', name: '배송 추적' },
    { id: 'absence', name: '부재 시' },
    { id: 'region', name: '배송 지역' },
    { id: 'time', name: '배송 시간' }
  ],

  // 반품
  return: [
    { id: 'procedure', name: '반품 절차' },
    { id: 'cost', name: '반품 비용' },
    { id: 'deadline', name: '반품 기한' }
  ],

  // 교환
  exchange: [
    { id: 'procedure', name: '교환 절차' },
    { id: 'deadline', name: '교환 기한' },
    { id: 'cost', name: '교환 비용' }
  ],

  // 수리
  repair: [
    { id: 'request', name: 'A/S 신청' },
    { id: 'period', name: 'A/S 기간' },
    { id: 'cost', name: '수리 비용' },
    { id: 'visit', name: '방문 수리' },
    { id: 'duration', name: '수리 기간' }
  ],

  // 보증
  warranty: [{ id: 'period', name: '보증 기간' }]
}
