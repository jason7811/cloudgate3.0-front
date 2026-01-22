/**
 * 상담 템플릿 Mock 데이터
 * - 실제 API 응답 형식에 맞춘 템플릿 데이터
 */
export const mockCounselTemplateResponse = {
  6737: [
    {
      brandId: 6737,
      id: 1001,
      question:
        '재고 문의 템플릿 재고 문의 템플릿 재고 문의 템플릿 재고 문의 템플릿 재고 문의 템플릿 재고 문의 템플릿 ',
      answer:
        '안녕하세요. 문의하신 상품의 재고는 현재 충분히 보유하고 있습니다.\n즉시 주문 가능하오니 편하신 시간에 주문 부탁드립니다.\n감사합니다.',
      displayStatus: true,
      type: 'IMAGE',
      tags: '재고,문의',
      createBy: 'admin01',
      createDate: '2025-12-15 10:30:00',
      modifyBy: 'admin01',
      modifyByName: '관리자1',
      modifyDate: '2025-12-15 10:30:00'
    },
    {
      brandId: 6737,
      id: 1002,
      question: '배송 지연 안내 템플릿',
      answer:
        '고객님께 불편을 드려 대단히 죄송합니다.\n현재 배송이 일시적으로 지연되고 있으며, 최대한 빠른 시일 내에 배송될 수 있도록 최선을 다하겠습니다.\n양해 부탁드립니다.',
      displayStatus: true,
      type: 'TEXT',
      tags: '배송,지연',
      createBy: 'manager02',
      createDate: '2025-12-10 14:20:15',
      modifyBy: 'manager02',
      modifyByName: '매니저2',
      modifyDate: '2026-01-10 09:15:30'
    },
    {
      brandId: 6737,
      id: 1003,
      question: '교환/환불 안내 템플릿',
      answer:
        '교환 및 환불은 상품 수령 후 7일 이내 가능합니다.\n단, 착용 또는 사용 흔적이 있는 경우 교환/환불이 제한될 수 있습니다.\n자세한 사항은 고객센터로 문의 부탁드립니다.',
      displayStatus: true,
      type: 'TEXT',
      tags: '교환,환불,반품',
      createBy: 'cs_team',
      createDate: '2025-11-20 16:45:00',
      modifyBy: 'admin01',
      modifyByName: '관리자1',
      modifyDate: '2025-12-25 11:20:00'
    },
    {
      brandId: 6737,
      id: 1004,
      question: '사이즈 문의 응대 템플릿',
      answer:
        '문의하신 상품의 사이즈는 상세페이지의 사이즈표를 참고해주시기 바랍니다.\n추가적으로 궁금하신 사항이 있으시면 언제든지 문의해주세요.\n감사합니다.',
      displayStatus: false,
      type: 'TEXT',
      tags: '사이즈,치수',
      createBy: 'cs_team',
      createDate: '2025-10-05 09:10:00',
      modifyBy: 'cs_team',
      modifyByName: 'CS팀',
      modifyDate: '2025-11-15 14:30:00'
    },
    {
      brandId: 6737,
      id: 1005,
      question: '품절 상품 입고 예정 안내',
      answer:
        '현재 해당 상품은 품절 상태이며, 다음 달 중순에 입고 예정입니다.\n입고 시 알림톡으로 안내해드리겠습니다.\n조금만 기다려주시면 감사하겠습니다.',
      displayStatus: true,
      type: 'IMAGE',
      tags: '품절,입고,재입고',
      createBy: 'manager02',
      createDate: '2026-01-05 13:25:00',
      modifyBy: 'manager02',
      modifyByName: '매니저2',
      modifyDate: '2026-01-05 13:25:00'
    },
    {
      brandId: 6737,
      id: 1006,
      question: '할인 쿠폰 문의 응대',
      answer:
        '현재 진행 중인 프로모션은 회원 전용 10% 할인 쿠폰이 있습니다.\n마이페이지에서 쿠폰을 다운로드하신 후 사용하실 수 있습니다.\n감사합니다.',
      displayStatus: true,
      type: 'TEXT',
      tags: '쿠폰,할인,프로모션',
      createBy: 'marketing',
      createDate: '2025-12-01 10:00:00',
      modifyBy: 'marketing',
      modifyByName: '마케팅팀',
      modifyDate: '2026-01-12 15:40:00'
    },
    {
      brandId: 6737,
      id: 1007,
      question: '색상 문의 템플릿',
      answer:
        '상품의 실제 색상은 모니터 환경에 따라 다소 차이가 있을 수 있습니다.\n상세페이지의 이미지를 참고해주시고, 추가 문의사항은 고객센터로 연락 부탁드립니다.',
      displayStatus: false,
      type: 'IMAGE',
      tags: '색상,컬러',
      createBy: 'admin01',
      createDate: '2025-09-18 11:20:00',
      modifyBy: 'admin01',
      modifyByName: '관리자1',
      modifyDate: '2025-10-22 16:10:00'
    },
    {
      brandId: 6737,
      id: 1008,
      question: '배송비 안내 템플릿',
      answer:
        '배송비는 3만원 이상 구매 시 무료이며, 3만원 미만 구매 시 3,000원의 배송비가 부과됩니다.\n제주 및 도서산간 지역은 추가 배송비가 발생할 수 있습니다.',
      displayStatus: true,
      type: 'TEXT',
      tags: '배송비,무료배송',
      createBy: 'cs_team',
      createDate: '2025-11-30 08:50:00',
      modifyBy: 'cs_team',
      modifyByName: 'CS팀',
      modifyDate: '2025-11-30 08:50:00'
    }
  ]
}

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
