/**
 * 상담 유형(카테고리) Mock 데이터
 * - 실제 API 응답 형식: { data: [...] }
 * isUsed: 후처리로 사용된 적 있는지에 대한 체크를 어떻게 해야 하는지 모르겠어서 임시로 사용
 */
export const mockCounselCategoryResponse = {
  6737: [
    {
      counselId: 1,
      counselTitle: '기타',
      description: '',
      regDate: '2025-06-19 13:53:29',
      isUsed: false,
      available: false,
      isLastLevel: true,
      createBy: null,
      createName: 'TWC_hyl',
      counselType: 'TALK_MAIL',
      childCounselIds: [],
      parentCounselId: null
    },
    {
      counselId: 2,
      counselTitle: '상품 문의',
      description: '상품 관련 문의사항을 처리하는 상담 유형입니다.',
      regDate: '2025-06-10 10:20:11',
      isUsed: false,
      available: true,
      isLastLevel: false,
      createBy: null,
      createName: '홍길동',
      counselType: 'TALK_MAIL',
      childCounselIds: [3, 6],
      parentCounselId: null
    },
    {
      counselId: 3,
      counselTitle: '재고/입고',
      description: '상품의 재고 여부 및 입고 예정일 관련 문의를 처리합니다.',
      regDate: '2025-06-10 11:05:30',
      isUsed: true,
      available: false,
      isLastLevel: false,
      createBy: null,
      createName: '홍길동',
      counselType: 'TALK_MAIL',
      childCounselIds: [4, 5],
      parentCounselId: 2
    },
    {
      counselId: 4,
      counselTitle: '재고 확인',
      description: '현재 재고 보유 여부를 확인하는 문의입니다.',
      regDate: '2025-06-10 11:10:15',
      isUsed: true,
      available: true,
      isLastLevel: true,
      createBy: null,
      createName: '홍길동',
      counselType: 'TALK_MAIL',
      childCounselIds: [],
      parentCounselId: 3
    },
    {
      counselId: 5,
      counselTitle: '입고 예정일',
      description: '품절 상품의 입고 예정일을 문의합니다.',
      regDate: '2025-06-10 11:12:30',
      isUsed: false,
      available: true,
      isLastLevel: true,
      createBy: null,
      createName: '홍길동',
      counselType: 'TALK_MAIL',
      childCounselIds: [],
      parentCounselId: 3
    },
    {
      counselId: 6,
      counselTitle: '사이즈/색상',
      description: '상품의 사이즈, 색상, 재질 등 상세 스펙 관련 문의를 처리합니다.',
      regDate: '2025-06-10 11:07:10',
      isUsed: true,
      available: true,
      isLastLevel: true,
      createBy: null,
      createName: '홍길동',
      counselType: 'TALK_MAIL',
      childCounselIds: [],
      parentCounselId: 2
    },
    {
      counselId: 7,
      counselTitle: '배송 문의',
      description: '배송/배송지/배송 지연 관련 문의입니다.',
      regDate: '2025-06-11 09:00:00',
      isUsed: true,
      available: true,
      isLastLevel: true,
      createBy: null,
      createName: '김철수',
      counselType: 'TALK_MAIL',
      childCounselIds: [],
      parentCounselId: null
    }
  ]
}
