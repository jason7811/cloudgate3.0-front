// 샘플 카테고리 데이터
export const SAMPLE_CATEGORIES = [
  {
    data: {
      uuid: 'category-1',
      name: '상품 문의',
      type: 'parent',
      parent: null,
      categoryDescription: '상품에 대한 문의사항'
    },
    children: [
      {
        data: {
          uuid: 'category-1-1',
          name: '상품 정보',
          type: 'child',
          parent: 'category-1',
          categoryDescription: '상품의 상세 정보에 대한 문의'
        },
        children: []
      },
      {
        data: {
          uuid: 'category-1-2',
          name: '배송 문의',
          type: 'child',
          parent: 'category-1',
          categoryDescription: '배송 관련 문의사항'
        },
        children: []
      }
    ]
  },
  {
    data: {
      uuid: 'category-2',
      name: '환불/교환',
      type: 'parent',
      parent: null,
      categoryDescription: '환불 및 교환 관련 문의'
    },
    children: [
      {
        data: {
          uuid: 'category-2-1',
          name: '환불 신청',
          type: 'child',
          parent: 'category-2',
          categoryDescription: '환불 신청 관련 문의'
        },
        children: []
      }
    ]
  },
  {
    data: {
      uuid: 'category-3',
      name: '상담 대기 메시지',
      type: 'parent',
      parent: null,
      categoryDescription: '상담 대기 메시지'
    },
    children: [
      {
        data: {
          uuid: 'category-3-1',
          name: '상담 대기 메시지',
          type: 'child',
          parent: 'category-3',
          categoryDescription: '상담 대기 메시지'
        },
        children: []
      }
    ]
  }
]

// 상담사 정보 리스트
export const COUNSELOR_LIST = [
  { id: 'counselor-1', name: '김상담', email: 'kim@example.com' },
  { id: 'counselor-2', name: '이상담', email: 'lee@example.com' },
  { id: 'counselor-3', name: '박상담', email: 'park@example.com' },
  { id: 'counselor-4', name: '최상담', email: 'choi@example.com' },
  { id: 'counselor-5', name: '정상담', email: 'jung@example.com' },
  { id: 'counselor-6', name: '오상담', email: 'oh@example.com' },
  { id: 'counselor-7', name: '유상담', email: 'yu@example.com' },
  { id: 'counselor-8', name: '장상담', email: 'jang@example.com' },
  { id: 'counselor-9', name: '서상담', email: 'seo@example.com' },
  { id: 'counselor-10', name: '나상담', email: 'na@example.com' }
]

// 최하위 카테고리별 상담사 할당 매핑
// 한 상담사가 여러 하위 카테고리를 맡을 수 있음
export const CATEGORY_COUNSELOR_MAPPING = {
  // 상품 정보 카테고리
  'category-1-1': ['counselor-1', 'counselor-2', 'counselor-3'],

  // 배송 문의 카테고리
  'category-1-2': ['counselor-2', 'counselor-4', 'counselor-5'],

  // 환불 신청 카테고리
  'category-2-1': ['counselor-1', 'counselor-6', 'counselor-7', 'counselor-8']
}
