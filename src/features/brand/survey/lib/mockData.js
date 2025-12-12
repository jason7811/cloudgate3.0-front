/**
 * 설문조사 Mock 데이터 (브랜드별)
 */
const SURVEY_MOCK_DATA_BY_BRAND = {
  daegu: [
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
      image: '/public/images/preview/space.png',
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
    },
    {
      id: 114,
      title: '모바일 앱 성능 조사',
      description: '앱의 로딩 속도와 반응성에 대한 사용자 경험을 평가합니다.',
      surveyType: 'in-progress',
      startDate: '2025-11-20T00:00:00.000Z',
      endDate: '2025-12-20T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-14.png',
      contents: [
        {
          id: 14001,
          question: '앱 실행 속도는 어떠신가요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 140011, answer: '매우 빠름' },
            { id: 140012, answer: '빠름' },
            { id: 140013, answer: '보통' },
            { id: 140014, answer: '느림' }
          ]
        },
        {
          id: 14002,
          question: '성능 개선이 필요한 부분을 모두 선택해주세요.',
          questionType: 'multi-choice',
          essential: false,
          answerList: [
            { id: 140021, answer: '앱 실행 속도' },
            { id: 140022, answer: '화면 전환 속도' },
            { id: 140023, answer: '데이터 로딩 속도' },
            { id: 140024, answer: '검색 속도' }
          ]
        }
      ]
    },
    {
      id: 115,
      title: '검색 기능 만족도 조사',
      description: '상품 검색의 정확성과 편의성에 대한 의견을 수집합니다.',
      surveyType: 'waiting',
      startDate: '2025-12-15T00:00:00.000Z',
      endDate: '2025-12-25T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-15.png',
      contents: [
        {
          id: 15001,
          question: '검색 결과의 정확도는 어떠신가요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 150011, answer: '매우 정확함' },
            { id: 150012, answer: '정확함' },
            { id: 150013, answer: '보통' },
            { id: 150014, answer: '부정확함' }
          ]
        },
        {
          id: 15002,
          question: '검색 기능 개선 의견을 자유롭게 적어주세요.',
          questionType: 'essay',
          essential: false,
          answerList: []
        }
      ]
    },
    {
      id: 116,
      title: '리뷰 작성 경험 조사',
      description: '상품 리뷰 작성 과정의 편의성과 만족도를 확인합니다.',
      surveyType: 'scheduled',
      startDate: '2026-01-20T00:00:00.000Z',
      endDate: '2026-01-30T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-16.png',
      contents: [
        {
          id: 16001,
          question: '리뷰 작성이 쉬웠나요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 160011, answer: '매우 쉬움' },
            { id: 160012, answer: '쉬움' },
            { id: 160013, answer: '보통' },
            { id: 160014, answer: '어려움' }
          ]
        },
        {
          id: 16002,
          question: '리뷰 작성 시 유용했던 기능을 모두 선택해주세요.',
          questionType: 'multi-choice',
          essential: false,
          answerList: [
            { id: 160021, answer: '사진 업로드' },
            { id: 160022, answer: '별점 평가' },
            { id: 160023, answer: '템플릿 제공' },
            { id: 160024, answer: '자동 저장' }
          ]
        }
      ]
    },
    {
      id: 117,
      title: '환불/교환 서비스 만족도 조사',
      description: '환불 및 교환 처리 과정의 만족도를 조사합니다.',
      surveyType: 'completed',
      startDate: '2025-09-15T00:00:00.000Z',
      endDate: '2025-09-30T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-17.png',
      contents: [
        {
          id: 17001,
          question: '환불/교환 처리 속도에 만족하셨나요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 170011, answer: '매우 만족' },
            { id: 170012, answer: '만족' },
            { id: 170013, answer: '보통' },
            { id: 170014, answer: '불만족' }
          ]
        },
        {
          id: 17002,
          question: '환불/교환 경험에 대한 자세한 의견을 적어주세요.',
          questionType: 'essay',
          essential: false,
          answerList: []
        }
      ]
    },
    {
      id: 118,
      title: '상품 추천 시스템 만족도 조사',
      description: 'AI 기반 상품 추천의 정확성과 유용성에 대한 평가를 수집합니다.',
      surveyType: 'in-progress',
      startDate: '2025-11-25T00:00:00.000Z',
      endDate: '2025-12-25T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-18.png',
      contents: [
        {
          id: 18001,
          question: '추천된 상품이 마음에 들었나요?',
          questionType: 'multi-choice',
          essential: true,
          answerList: [
            { id: 180011, answer: '매우 마음에 듦' },
            { id: 180012, answer: '마음에 듦' },
            { id: 180013, answer: '보통' },
            { id: 180014, answer: '마음에 안 듦' }
          ]
        },
        {
          id: 18002,
          question: '추천 시스템 개선 의견을 적어주세요.',
          questionType: 'essay',
          essential: false,
          answerList: []
        }
      ]
    },
    {
      id: 119,
      title: '회원가입 프로세스 조사',
      description: '회원가입 과정의 편의성과 간편성을 평가합니다.',
      surveyType: 'waiting',
      startDate: '2025-12-20T00:00:00.000Z',
      endDate: '2025-12-30T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-19.png',
      contents: [
        {
          id: 19001,
          question: '회원가입이 쉬웠나요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 190011, answer: '매우 쉬움' },
            { id: 190012, answer: '쉬움' },
            { id: 190013, answer: '보통' },
            { id: 190014, answer: '어려움' }
          ]
        },
        {
          id: 19002,
          question: '사용한 회원가입 방법을 모두 선택해주세요.',
          questionType: 'multi-choice',
          essential: false,
          answerList: [
            { id: 190021, answer: '이메일' },
            { id: 190022, answer: '소셜 로그인' },
            { id: 190023, answer: '전화번호' },
            { id: 190024, answer: '간편 가입' }
          ]
        }
      ]
    },
    {
      id: 120,
      title: '고객 지원 채널 만족도 조사',
      description: '다양한 고객 지원 채널의 접근성과 효과성을 평가합니다.',
      surveyType: 'scheduled',
      startDate: '2026-02-01T00:00:00.000Z',
      endDate: '2026-02-15T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-20.png',
      contents: [
        {
          id: 20001,
          question: '주로 사용하는 고객 지원 채널은 무엇인가요?',
          questionType: 'multi-choice',
          essential: true,
          answerList: [
            { id: 200011, answer: '채팅 상담' },
            { id: 200012, answer: '전화 상담' },
            { id: 200013, answer: '이메일' },
            { id: 200014, answer: 'FAQ' }
          ]
        },
        {
          id: 20002,
          question: '고객 지원 서비스에 대한 전반적인 의견을 적어주세요.',
          questionType: 'essay',
          essential: false,
          answerList: []
        }
      ]
    },
    {
      id: 121,
      title: '할인 쿠폰 사용 경험 조사',
      description: '할인 쿠폰의 유용성과 사용 편의성에 대한 의견을 수집합니다.',
      surveyType: 'in-progress',
      startDate: '2025-11-30T00:00:00.000Z',
      endDate: '2025-12-30T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-21.png',
      contents: [
        {
          id: 21001,
          question: '할인 쿠폰을 자주 사용하시나요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 210011, answer: '매우 자주' },
            { id: 210012, answer: '자주' },
            { id: 210013, answer: '가끔' },
            { id: 210014, answer: '거의 안 함' }
          ]
        },
        {
          id: 21002,
          question: '쿠폰 사용 시 불편했던 점을 모두 선택해주세요.',
          questionType: 'multi-choice',
          essential: false,
          answerList: [
            { id: 210021, answer: '적용 과정 복잡' },
            { id: 210022, answer: '사용 조건 불명확' },
            { id: 210023, answer: '유효기간 짧음' },
            { id: 210024, answer: '할인율 낮음' }
          ]
        }
      ]
    },
    {
      id: 122,
      title: '상품 상세 페이지 만족도 조사',
      description: '상품 상세 정보의 충실도와 이해하기 쉬운 정도를 평가합니다.',
      surveyType: 'completed',
      startDate: '2025-10-10T00:00:00.000Z',
      endDate: '2025-10-25T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-22.png',
      contents: [
        {
          id: 22001,
          question: '상품 상세 정보가 충분했나요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 220011, answer: '매우 충분함' },
            { id: 220012, answer: '충분함' },
            { id: 220013, answer: '보통' },
            { id: 220014, answer: '부족함' }
          ]
        },
        {
          id: 22002,
          question: '추가로 필요한 정보가 있다면 적어주세요.',
          questionType: 'essay',
          essential: false,
          answerList: []
        }
      ]
    },
    {
      id: 123,
      title: '주문 취소 프로세스 조사',
      description: '주문 취소 과정의 편의성과 처리 속도에 대한 만족도를 확인합니다.',
      surveyType: 'waiting',
      startDate: '2025-12-25T00:00:00.000Z',
      endDate: '2026-01-05T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-23.png',
      contents: [
        {
          id: 23001,
          question: '주문 취소가 쉬웠나요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 230011, answer: '매우 쉬움' },
            { id: 230012, answer: '쉬움' },
            { id: 230013, answer: '보통' },
            { id: 230014, answer: '어려움' }
          ]
        },
        {
          id: 23002,
          question: '주문 취소 시 개선이 필요한 부분을 모두 선택해주세요.',
          questionType: 'multi-choice',
          essential: false,
          answerList: [
            { id: 230021, answer: '취소 절차' },
            { id: 230022, answer: '환불 속도' },
            { id: 230023, answer: '안내 메시지' },
            { id: 230024, answer: '취소 사유 입력' }
          ]
        }
      ]
    },
    {
      id: 124,
      title: '위시리스트 기능 만족도 조사',
      description: '찜하기 기능의 유용성과 사용 편의성에 대한 평가를 수집합니다.',
      surveyType: 'scheduled',
      startDate: '2026-02-10T00:00:00.000Z',
      endDate: '2026-02-20T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-24.png',
      contents: [
        {
          id: 24001,
          question: '위시리스트 기능을 자주 사용하시나요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 240011, answer: '매우 자주' },
            { id: 240012, answer: '자주' },
            { id: 240013, answer: '가끔' },
            { id: 240014, answer: '거의 안 함' }
          ]
        },
        {
          id: 24002,
          question: '위시리스트 기능 개선 의견을 적어주세요.',
          questionType: 'essay',
          essential: false,
          answerList: []
        }
      ]
    },
    {
      id: 125,
      title: '상품 비교 기능 만족도 조사',
      description: '상품 비교 기능의 유용성과 사용성에 대한 피드백을 수집합니다.',
      surveyType: 'in-progress',
      startDate: '2025-12-01T00:00:00.000Z',
      endDate: '2025-12-31T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-25.png',
      contents: [
        {
          id: 25001,
          question: '상품 비교 기능이 유용했나요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 250011, answer: '매우 유용함' },
            { id: 250012, answer: '유용함' },
            { id: 250013, answer: '보통' },
            { id: 250014, answer: '유용하지 않음' }
          ]
        },
        {
          id: 25002,
          question: '비교 기능에서 개선이 필요한 항목을 모두 선택해주세요.',
          questionType: 'multi-choice',
          essential: false,
          answerList: [
            { id: 250021, answer: '비교 항목 다양성' },
            { id: 250022, answer: '비교 화면 구성' },
            { id: 250023, answer: '비교 상품 개수' },
            { id: 250024, answer: '저장 기능' }
          ]
        }
      ]
    },
    {
      id: 126,
      title: '앱 업데이트 만족도 조사',
      description: '최근 앱 업데이트에 대한 만족도와 개선 사항을 조사합니다.',
      surveyType: 'completed',
      startDate: '2025-10-20T00:00:00.000Z',
      endDate: '2025-11-05T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-26.png',
      contents: [
        {
          id: 26001,
          question: '최근 업데이트에 만족하시나요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 260011, answer: '매우 만족' },
            { id: 260012, answer: '만족' },
            { id: 260013, answer: '보통' },
            { id: 260014, answer: '불만족' }
          ]
        },
        {
          id: 26002,
          question: '업데이트 관련 의견을 자유롭게 적어주세요.',
          questionType: 'essay',
          essential: false,
          answerList: []
        }
      ]
    },
    {
      id: 127,
      title: '장바구니 기능 만족도 조사',
      description: '장바구니 기능의 편의성과 유용성에 대한 평가를 수집합니다.',
      surveyType: 'waiting',
      startDate: '2026-01-05T00:00:00.000Z',
      endDate: '2026-01-15T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-27.png',
      contents: [
        {
          id: 27001,
          question: '장바구니 기능에 만족하시나요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 270011, answer: '매우 만족' },
            { id: 270012, answer: '만족' },
            { id: 270013, answer: '보통' },
            { id: 270014, answer: '불만족' }
          ]
        },
        {
          id: 27002,
          question: '장바구니에서 유용한 기능을 모두 선택해주세요.',
          questionType: 'multi-choice',
          essential: false,
          answerList: [
            { id: 270021, answer: '수량 변경' },
            { id: 270022, answer: '상품 삭제' },
            { id: 270023, answer: '선택 구매' },
            { id: 270024, answer: '나중에 구매' }
          ]
        }
      ]
    },
    {
      id: 128,
      title: '상품 필터 기능 만족도 조사',
      description: '상품 필터링 기능의 정확성과 편의성에 대한 의견을 수집합니다.',
      surveyType: 'scheduled',
      startDate: '2026-02-15T00:00:00.000Z',
      endDate: '2026-02-28T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-28.png',
      contents: [
        {
          id: 28001,
          question: '필터 기능이 원하는 상품을 찾는 데 도움이 되었나요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 280011, answer: '매우 도움됨' },
            { id: 280012, answer: '도움됨' },
            { id: 280013, answer: '보통' },
            { id: 280014, answer: '도움 안 됨' }
          ]
        },
        {
          id: 28002,
          question: '필터 기능 개선 의견을 적어주세요.',
          questionType: 'essay',
          essential: false,
          answerList: []
        }
      ]
    },
    {
      id: 129,
      title: '상품 리뷰 신뢰도 조사',
      description: '다른 사용자들의 리뷰에 대한 신뢰도와 유용성을 평가합니다.',
      surveyType: 'in-progress',
      startDate: '2025-12-05T00:00:00.000Z',
      endDate: '2026-01-05T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-29.png',
      contents: [
        {
          id: 29001,
          question: '상품 리뷰를 구매 결정에 활용하시나요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 290011, answer: '매우 자주' },
            { id: 290012, answer: '자주' },
            { id: 290013, answer: '가끔' },
            { id: 290014, answer: '거의 안 함' }
          ]
        },
        {
          id: 29002,
          question: '리뷰에서 가장 중요하게 보는 요소를 모두 선택해주세요.',
          questionType: 'multi-choice',
          essential: false,
          answerList: [
            { id: 290021, answer: '별점' },
            { id: 290022, answer: '사진' },
            { id: 290023, answer: '텍스트 내용' },
            { id: 290024, answer: '구매자 인증' }
          ]
        }
      ]
    },
    {
      id: 130,
      title: '결제 수단 다양성 조사',
      description: '제공되는 결제 수단의 다양성과 편의성에 대한 만족도를 확인합니다.',
      surveyType: 'completed',
      startDate: '2025-10-05T00:00:00.000Z',
      endDate: '2025-10-20T00:00:00.000Z',
      image: 'https://example.com/images/survey-banner-30.png',
      contents: [
        {
          id: 30001,
          question: '결제 수단 선택의 다양성에 만족하시나요?',
          questionType: 'single-choice',
          essential: true,
          answerList: [
            { id: 300011, answer: '매우 만족' },
            { id: 300012, answer: '만족' },
            { id: 300013, answer: '보통' },
            { id: 300014, answer: '불만족' }
          ]
        },
        {
          id: 30002,
          question: '추가로 원하는 결제 수단이 있다면 적어주세요.',
          questionType: 'essay',
          essential: false,
          answerList: []
        }
      ]
    }
  ],
  seoul: [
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
    }
  ]
}

/**
 * 브랜드별 설문조사 데이터 가져오기
 * @param {string} brandId - 브랜드 ID
 * @returns {Array} 해당 브랜드의 설문조사 데이터
 */
export const getSurveyMockData = brandId => {
  return SURVEY_MOCK_DATA_BY_BRAND[brandId] || []
}

// 하위 호환성을 위한 export (deprecated)
export const SURVEY_MOCK_DATA = SURVEY_MOCK_DATA_BY_BRAND.daegu
