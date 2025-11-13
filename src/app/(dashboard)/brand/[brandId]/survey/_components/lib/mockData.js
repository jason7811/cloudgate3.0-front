export const SURVEY_MOCK_DATA = [
  {
    id: 104,
    title: '앱 온보딩 경험 조사',
    description: '첫 사용 시 온보딩 흐름과 가이드를 어떻게 느끼셨는지 알려주세요.',
    surveyType: 'scheduled',
    startDate: '2025-12-20T00:00:00.000Z',
    endDate: '2025-12-27T00:00:00.000Z',
    image: 'https://example.com/images/survey-banner-4.png',
    contents: [
      {
        id: 4001,
        question: '온보딩 화면이 이해하기 쉬웠나요?',
        questionType: 'single-choice',
        essential: true,
        answerList: [
          { id: 40011, answer: '매우 그렇다' },
          { id: 40012, answer: '그렇다' },
          { id: 40013, answer: '보통이다' },
          { id: 40014, answer: '그렇지 않다' }
        ]
      },
      {
        id: 4002,
        question: '도움이 되었던 요소를 모두 선택해주세요.',
        questionType: 'multi-choice',
        essential: false,
        answerList: [
          { id: 40021, answer: '툴팁/가이드' },
          { id: 40022, answer: '샘플 데이터' },
          { id: 40023, answer: '체크리스트' },
          { id: 40024, answer: '건너뛰기 기능' }
        ]
      },
      {
        id: 4003,
        question: '개선이 필요하다고 느낀 부분을 적어주세요.',
        questionType: 'essay',
        essential: false,
        answerList: []
      }
    ]
  },
  {
    id: 105,
    title: '결제 경험 만족도 조사',
    description: '결제 흐름과 속도, 안정성에 대한 만족도를 확인합니다.',
    surveyType: 'in-progress',
    startDate: '2025-11-10T00:00:00.000Z',
    endDate: '2025-11-30T00:00:00.000Z',
    image: 'https://example.com/images/survey-banner-5.png',
    contents: [
      {
        id: 5001,
        question: '결제 과정에서 장애나 오류를 겪으셨나요?',
        questionType: 'single-choice',
        essential: true,
        answerList: [
          { id: 50011, answer: '전혀 없음' },
          { id: 50012, answer: '가끔 있음' },
          { id: 50013, answer: '자주 있음' }
        ]
      },
      {
        id: 5002,
        question: '자주 사용하는 결제 수단을 모두 선택해주세요.',
        questionType: 'multi-choice',
        essential: false,
        answerList: [
          { id: 50021, answer: '신용/체크카드' },
          { id: 50022, answer: '계좌이체' },
          { id: 50023, answer: '간편결제(페이)' },
          { id: 50024, answer: '휴대폰 결제' }
        ]
      },
      {
        id: 5003,
        question: '결제 경험을 한 줄로 평가해 주세요.',
        questionType: 'essay',
        essential: false,
        answerList: []
      }
    ]
  },
  {
    id: 106,
    title: '고객센터 응대 품질 조사',
    description: '문의 응답의 신속성과 정확성에 대한 피드백을 수집합니다.',
    surveyType: 'waiting',
    startDate: '2025-12-05T00:00:00.000Z',
    endDate: '2025-12-15T00:00:00.000Z',
    image: 'https://example.com/images/survey-banner-6.png',
    contents: [
      {
        id: 6001,
        question: '응답 속도에 만족하셨나요?',
        questionType: 'single-choice',
        essential: true,
        answerList: [
          { id: 60011, answer: '매우 만족' },
          { id: 60012, answer: '만족' },
          { id: 60013, answer: '보통' },
          { id: 60014, answer: '불만족' }
        ]
      },
      {
        id: 6002,
        question: '담당자의 태도/전문성 중 개선이 필요하다고 느낀 항목을 모두 선택해주세요.',
        questionType: 'multi-choice',
        essential: false,
        answerList: [
          { id: 60021, answer: '친절도' },
          { id: 60022, answer: '전문성' },
          { id: 60023, answer: '해결 속도' },
          { id: 60024, answer: '추가 안내 정확성' }
        ]
      },
      {
        id: 6003,
        question: '추가로 남기고 싶은 의견을 자유롭게 적어주세요.',
        questionType: 'essay',
        essential: false,
        answerList: []
      }
    ]
  },
  {
    id: 107,
    title: '프로모션/이벤트 만족도 조사',
    description: '최근 진행한 프로모션의 만족도와 참여 동기를 확인합니다.',
    surveyType: 'scheduled',
    startDate: '2026-01-05T00:00:00.000Z',
    endDate: '2026-01-12T00:00:00.000Z',
    image: 'https://example.com/images/survey-banner-7.png',
    contents: [
      {
        id: 7001,
        question: '이벤트 참여 이유는 무엇이었나요?',
        questionType: 'multi-choice',
        essential: true,
        answerList: [
          { id: 70011, answer: '혜택(할인/쿠폰)' },
          { id: 70012, answer: '흥미로운 주제' },
          { id: 70013, answer: '지인의 추천' },
          { id: 70014, answer: '기타' }
        ]
      },
      {
        id: 7002,
        question: '이벤트 전반의 만족도를 선택해주세요.',
        questionType: 'single-choice',
        essential: true,
        answerList: [
          { id: 70021, answer: '매우 만족' },
          { id: 70022, answer: '만족' },
          { id: 70023, answer: '보통' },
          { id: 70024, answer: '불만족' }
        ]
      },
      {
        id: 7003,
        question: '추가로 원하는 프로모션이 있다면 적어주세요.',
        questionType: 'essay',
        essential: false,
        answerList: []
      }
    ]
  },
  {
    id: 108,
    title: '알림/푸시 품질 조사',
    description: '앱 푸시/이메일 알림의 빈도와 유용성에 대해 평가해주세요.',
    surveyType: 'in-progress',
    startDate: '2025-11-01T00:00:00.000Z',
    endDate: '2025-12-01T00:00:00.000Z',
    image: 'https://example.com/images/survey-banner-8.png',
    contents: [
      {
        id: 8001,
        question: '알림 빈도는 적절했나요?',
        questionType: 'single-choice',
        essential: true,
        answerList: [
          { id: 80011, answer: '매우 적절함' },
          { id: 80012, answer: '적절함' },
          { id: 80013, answer: '과도함' },
          { id: 80014, answer: '매우 과도함' }
        ]
      },
      {
        id: 8002,
        question: '주로 어떤 채널의 알림이 유용했나요? (복수 선택)',
        questionType: 'multi-choice',
        essential: false,
        answerList: [
          { id: 80021, answer: '앱 푸시' },
          { id: 80022, answer: '이메일' },
          { id: 80023, answer: 'SMS' },
          { id: 80024, answer: '카카오/메신저' }
        ]
      },
      {
        id: 8003,
        question: '알림 관련 개선 요청이 있으면 작성해주세요.',
        questionType: 'essay',
        essential: false,
        answerList: []
      }
    ]
  },
  {
    id: 109,
    title: '배송 서비스 만족도 조사',
    description: '배송 속도와 포장 상태, 배송원 서비스에 대한 만족도를 확인합니다.',
    surveyType: 'completed',
    startDate: '2025-10-01T00:00:00.000Z',
    endDate: '2025-10-31T00:00:00.000Z',
    image: 'https://example.com/images/survey-banner-9.png',
    contents: [
      {
        id: 9001,
        question: '배송 속도에 만족하셨나요?',
        questionType: 'single-choice',
        essential: true,
        answerList: [
          { id: 90011, answer: '매우 만족' },
          { id: 90012, answer: '만족' },
          { id: 90013, answer: '보통' },
          { id: 90014, answer: '불만족' }
        ]
      },
      {
        id: 9002,
        question: '만족스러웠던 배송 서비스 요소를 모두 선택해주세요.',
        questionType: 'multi-choice',
        essential: false,
        answerList: [
          { id: 90021, answer: '빠른 배송' },
          { id: 90022, answer: '안전한 포장' },
          { id: 90023, answer: '배송원 친절도' },
          { id: 90024, answer: '배송 추적 시스템' }
        ]
      },
      {
        id: 9003,
        question: '배송 서비스 개선 의견을 자유롭게 적어주세요.',
        questionType: 'essay',
        essential: false,
        answerList: []
      }
    ]
  },
  {
    id: 110,
    title: '상품 품질 만족도 조사',
    description: '구매하신 상품의 품질과 설명 일치도에 대한 평가를 수집합니다.',
    surveyType: 'waiting',
    startDate: '2025-12-10T00:00:00.000Z',
    endDate: '2025-12-20T00:00:00.000Z',
    image: 'https://example.com/images/survey-banner-10.png',
    contents: [
      {
        id: 10001,
        question: '상품이 설명과 일치했나요?',
        questionType: 'single-choice',
        essential: true,
        answerList: [
          { id: 100011, answer: '완전히 일치' },
          { id: 100012, answer: '대체로 일치' },
          { id: 100013, answer: '약간 다름' },
          { id: 100014, answer: '많이 다름' }
        ]
      },
      {
        id: 10002,
        question: '상품 품질에 만족하셨나요?',
        questionType: 'single-choice',
        essential: true,
        answerList: [
          { id: 100021, answer: '매우 만족' },
          { id: 100022, answer: '만족' },
          { id: 100023, answer: '보통' },
          { id: 100024, answer: '불만족' }
        ]
      },
      {
        id: 10003,
        question: '추가 의견이 있으시면 작성해주세요.',
        questionType: 'essay',
        essential: false,
        answerList: []
      }
    ]
  },
  {
    id: 111,
    title: '회원 등급 혜택 만족도 조사',
    description: '회원 등급별 제공되는 혜택에 대한 만족도와 개선 의견을 수집합니다.',
    surveyType: 'in-progress',
    startDate: '2025-11-15T00:00:00.000Z',
    endDate: '2025-12-15T00:00:00.000Z',
    image: 'https://example.com/images/survey-banner-11.png',
    contents: [
      {
        id: 11001,
        question: '현재 회원 등급 혜택에 만족하시나요?',
        questionType: 'single-choice',
        essential: true,
        answerList: [
          { id: 110011, answer: '매우 만족' },
          { id: 110012, answer: '만족' },
          { id: 110013, answer: '보통' },
          { id: 110014, answer: '불만족' }
        ]
      },
      {
        id: 11002,
        question: '가장 유용했던 혜택을 모두 선택해주세요.',
        questionType: 'multi-choice',
        essential: false,
        answerList: [
          { id: 110021, answer: '할인 쿠폰' },
          { id: 110022, answer: '무료 배송' },
          { id: 110023, answer: '적립금' },
          { id: 110024, answer: '우선 주문' }
        ]
      },
      {
        id: 11003,
        question: '추가로 원하는 혜택이 있다면 적어주세요.',
        questionType: 'essay',
        essential: false,
        answerList: []
      }
    ]
  },
  {
    id: 112,
    title: '신규 기능 사용성 조사',
    description: '최근 출시된 신규 기능의 사용성과 유용성에 대한 피드백을 수집합니다.',
    surveyType: 'scheduled',
    startDate: '2026-01-15T00:00:00.000Z',
    endDate: '2026-01-25T00:00:00.000Z',
    image: 'https://example.com/images/survey-banner-12.png',
    contents: [
      {
        id: 12001,
        question: '신규 기능을 사용해보셨나요?',
        questionType: 'single-choice',
        essential: true,
        answerList: [
          { id: 120011, answer: '자주 사용함' },
          { id: 120012, answer: '가끔 사용함' },
          { id: 120013, answer: '거의 사용 안 함' },
          { id: 120014, answer: '사용 안 함' }
        ]
      },
      {
        id: 12002,
        question: '사용한 신규 기능을 모두 선택해주세요.',
        questionType: 'multi-choice',
        essential: false,
        answerList: [
          { id: 120021, answer: 'AI 추천' },
          { id: 120022, answer: '빠른 주문' },
          { id: 120023, answer: '리뷰 관리' },
          { id: 120024, answer: '알림 설정' }
        ]
      },
      {
        id: 12003,
        question: '신규 기능에 대한 개선 의견을 적어주세요.',
        questionType: 'essay',
        essential: false,
        answerList: []
      }
    ]
  },
  {
    id: 113,
    title: '전체 서비스 종합 만족도 조사',
    description: '서비스 전반에 대한 종합적인 만족도와 재이용 의향을 조사합니다.',
    surveyType: 'completed',
    startDate: '2025-09-01T00:00:00.000Z',
    endDate: '2025-09-30T00:00:00.000Z',
    image: 'https://example.com/images/survey-banner-13.png',
    contents: [
      {
        id: 13001,
        question: '전체적인 서비스 만족도는 어떠신가요?',
        questionType: 'single-choice',
        essential: true,
        answerList: [
          { id: 130011, answer: '매우 만족' },
          { id: 130012, answer: '만족' },
          { id: 130013, answer: '보통' },
          { id: 130014, answer: '불만족' }
        ]
      },
      {
        id: 13002,
        question: '다른 사람에게 추천하시겠어요?',
        questionType: 'single-choice',
        essential: true,
        answerList: [
          { id: 130021, answer: '강력 추천' },
          { id: 130022, answer: '추천' },
          { id: 130023, answer: '보통' },
          { id: 130024, answer: '비추천' }
        ]
      },
      {
        id: 13003,
        question: '서비스 전반에 대한 의견을 자유롭게 적어주세요.',
        questionType: 'essay',
        essential: false,
        answerList: []
      }
    ]
  }
]
