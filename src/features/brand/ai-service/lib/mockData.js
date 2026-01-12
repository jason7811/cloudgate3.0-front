/**
 * AI FAQ 어시스턴트 Mock 데이터 (브랜드별)
 */
const aiFaqAssistantDataByBrand = {
  daegu: [
    {
      id: 1,
      name: '어시스턴트1',
      description: '롯데 하이마트 어시스턴트1 설명',
      status: 'active',

      faqs: [
        {
          id: 1,
          category: 'product',
          subCategory: 'appliance',
          detailCategory: 'refrigerator',
          question:
            '냉장고 배송은 얼마나 걸리나요?냉장고 배송은 얼마나 걸리나요?냉장고 배송은 얼마나 걸리나요?냉장고 배송은 얼마나 걸리나요?냉장고 배송은 얼마나 걸리나요?냉장고 배송은 얼마나 걸리나요?냉장고 배송은 얼마나 걸리나요?냉장고 배송은 얼마나 걸리나요?냉장고 배송은 얼마나 걸리나요?',
          answer:
            '주문하신 냉장고는 평일 기준 3-5일 내 배송됩니다. 설치가 필요한 제품의 경우 별도로 설치 일정을 조율해드립니다.',
          adoptionCount: 1245,
          createdAt: '2024-01-05',
          updatedAt: '2024-01-15'
        },
        {
          id: 2,
          category: 'product',
          subCategory: 'appliance',
          detailCategory: 'washer',
          question: '세탁기 용량은 어떻게 선택하나요?',
          answer: '1-2인 가구는 8-10kg, 3-4인 가구는 12-14kg, 5인 이상 가구는 16kg 이상을 권장합니다.',
          adoptionCount: 892,
          createdAt: '2024-01-10',
          updatedAt: '2024-01-20'
        },
        {
          id: 3,
          category: 'product',
          subCategory: 'appliance',
          detailCategory: 'aircon',
          question: '에어컨 설치비는 별도인가요?',
          answer:
            '네, 설치비는 별도입니다. 기본 설치비는 50,000원이며, 추가 공사가 필요한 경우 별도 비용이 발생할 수 있습니다.',
          adoptionCount: 1567,
          createdAt: '2024-01-20',
          updatedAt: '2024-02-01'
        },
        {
          id: 4,
          category: 'order',
          subCategory: 'payment',
          detailCategory: 'method',
          question: '어떤 결제 방법을 사용할 수 있나요?',
          answer:
            '신용카드, 체크카드, 무통장입금, 휴대폰 소액결제, 간편결제(네이버페이, 카카오페이, 토스페이)를 이용하실 수 있습니다.',
          adoptionCount: 2341,
          createdAt: '2024-01-01',
          updatedAt: '2024-01-10'
        },
        {
          id: 5,
          category: 'order',
          subCategory: 'order',
          detailCategory: 'cancel',
          question: '주문을 취소하고 싶어요',
          answer:
            '주문 취소는 마이페이지 > 주문내역에서 가능하며, 배송 전까지는 무료로 취소 가능합니다. 배송이 시작된 경우 반품 절차를 진행해주세요.',
          adoptionCount: 987,
          createdAt: '2024-01-15',
          updatedAt: '2024-01-25'
        },
        {
          id: 6,
          category: 'delivery',
          subCategory: 'info',
          detailCategory: 'schedule',
          question: '배송 일정을 변경할 수 있나요?',
          answer:
            '배송 전까지는 배송 일정 변경이 가능합니다. 고객센터로 연락주시거나 주문내역에서 변경 요청을 해주세요.',
          adoptionCount: 654,
          createdAt: '2024-01-25',
          updatedAt: '2024-02-05'
        },
        {
          id: 7,
          category: 'delivery',
          subCategory: 'info',
          detailCategory: 'fee',
          question: '배송비는 얼마인가요?',
          answer:
            '5만원 이상 구매 시 무료배송이며, 미만 구매 시 3,000원의 배송비가 발생합니다. 제주도 및 도서산간 지역은 추가 배송비가 발생할 수 있습니다.',
          adoptionCount: 1789,
          createdAt: '2024-01-08',
          updatedAt: '2024-01-18'
        },
        {
          id: 8,
          category: 'exchange',
          subCategory: 'return',
          detailCategory: 'procedure',
          question: '반품은 어떻게 하나요?',
          answer:
            '상품 수령 후 7일 이내에 반품 신청이 가능합니다. 마이페이지에서 반품 신청을 하시면 택배 기사님이 방문하여 상품을 수거해갑니다.',
          adoptionCount: 1123,
          createdAt: '2024-01-12',
          updatedAt: '2024-01-22'
        },
        {
          id: 9,
          category: 'exchange',
          subCategory: 'exchange',
          detailCategory: 'procedure',
          question: '상품을 교환하고 싶어요',
          answer:
            '상품 수령 후 7일 이내에 교환 신청이 가능합니다. 단순 변심의 경우 왕복 배송비가 발생하며, 제품 하자의 경우 무료로 교환해드립니다.',
          adoptionCount: 756,
          createdAt: '2024-01-23',
          updatedAt: '2024-02-03'
        },
        {
          id: 10,
          category: 'as',
          subCategory: 'repair',
          detailCategory: 'request',
          question: 'A/S는 어떻게 신청하나요?',
          answer:
            '고객센터(1588-0000)로 연락주시거나 온라인에서 A/S 신청을 하실 수 있습니다. 제품 구매일로부터 1년간 무상 A/S가 제공됩니다.',
          adoptionCount: 1345,
          createdAt: '2024-01-18',
          updatedAt: '2024-01-28'
        },
        {
          id: 11,
          category: 'as',
          subCategory: 'repair',
          detailCategory: 'period',
          question: 'A/S 기간은 얼마나 되나요?',
          answer:
            '일반적으로 방문 수리의 경우 신청 후 2-3일 내 방문하며, 간단한 수리는 당일 처리 가능합니다. 부품이 필요한 경우 추가 시간이 소요될 수 있습니다.',
          adoptionCount: 923,
          createdAt: '2024-01-28',
          updatedAt: '2024-02-08'
        },
        {
          id: 12,
          category: 'product',
          subCategory: 'appliance',
          detailCategory: 'tv',
          question: 'TV 벽걸이 설치가 가능한가요?',
          answer:
            '네, 벽걸이 설치가 가능합니다. 별도의 설치비용이 발생하며, 벽면 상태에 따라 추가 공사가 필요할 수 있습니다.',
          adoptionCount: 1456,
          createdAt: '2024-01-20',
          updatedAt: '2024-01-30'
        }
      ]
    },
    {
      id: 2,
      name: '어시스턴트2',
      description: '롯데 하이마트 어시스턴트2 설명',
      status: 'syncing',

      faqs: [
        {
          id: 13,
          category: 'product',
          subCategory: 'daily',
          detailCategory: 'cleaning',
          question: '로봇청소기 배터리 수명은 얼마나 되나요?',
          answer:
            '일반적으로 로봇청소기 배터리는 2-3년 정도 사용 가능하며, 사용 빈도에 따라 다를 수 있습니다. 배터리 교체는 A/S 센터에서 가능합니다.',
          adoptionCount: 987,
          createdAt: '2024-01-02',
          updatedAt: '2024-01-12'
        },
        {
          id: 14,
          category: 'product',
          subCategory: 'daily',
          detailCategory: 'cleaning',
          question: '로봇청소기 소음이 심한가요?',
          answer:
            '최신 모델의 경우 소음이 크게 개선되었으며, 일반적으로 50-60dB 수준입니다. 야간 사용 시 저소음 모드를 활용하실 수 있습니다.',
          adoptionCount: 654,
          createdAt: '2024-01-15',
          updatedAt: '2024-01-25'
        },
        {
          id: 15,
          category: 'product',
          subCategory: 'furniture',
          detailCategory: 'bed',
          question: '침대 조립은 직접 해야 하나요?',
          answer:
            '조립 서비스를 선택하시면 전문 기사님이 방문하여 조립해드립니다. 조립비는 별도로 발생하며, 직접 조립도 가능합니다.',
          adoptionCount: 1234,
          createdAt: '2024-01-21',
          updatedAt: '2024-02-01'
        },
        {
          id: 16,
          category: 'product',
          subCategory: 'furniture',
          detailCategory: 'sofa',
          question: '소파 크기는 어떻게 확인하나요?',
          answer:
            '제품 상세페이지에 치수가 명시되어 있으며, 실제 공간에 맞는지 확인하시려면 가상 배치 서비스를 이용하실 수 있습니다.',
          adoptionCount: 789,
          createdAt: '2024-01-08',
          updatedAt: '2024-01-18'
        },
        {
          id: 17,
          category: 'order',
          subCategory: 'payment',
          detailCategory: 'discount',
          question: '할인 쿠폰은 어떻게 사용하나요?',
          answer:
            '결제 페이지에서 쿠폰 선택 버튼을 클릭하시면 보유하신 쿠폰 목록이 나타납니다. 적용 가능한 쿠폰을 선택하시면 자동으로 할인이 적용됩니다.',
          adoptionCount: 2341,
          createdAt: '2024-01-05',
          updatedAt: '2024-01-15'
        },
        {
          id: 18,
          category: 'order',
          subCategory: 'payment',
          detailCategory: 'installment',
          question: '할부 결제가 가능한가요?',
          answer:
            '네, 할부 결제가 가능합니다. 2개월부터 24개월까지 선택하실 수 있으며, 카드사별로 할부 수수료가 다를 수 있습니다.',
          adoptionCount: 1567,
          createdAt: '2024-01-10',
          updatedAt: '2024-01-20'
        },
        {
          id: 19,
          category: 'delivery',
          subCategory: 'info',
          detailCategory: 'tracking',
          question: '배송 현황을 어디서 확인하나요?',
          answer: '마이페이지 > 주문내역에서 배송 추적이 가능하며, SMS로도 배송 정보를 안내해드립니다.',
          adoptionCount: 892,
          createdAt: '2024-01-25',
          updatedAt: '2024-02-05'
        },
        {
          id: 20,
          category: 'delivery',
          subCategory: 'info',
          detailCategory: 'absence',
          question: '배송 당일 집에 없으면 어떻게 되나요?',
          answer:
            '부재 시에는 문 앞에 배송이 되거나, 재배송을 요청하실 수 있습니다. 배송 기사님께 직접 연락하여 배송 일정을 조율하실 수 있습니다.',
          adoptionCount: 1123,
          createdAt: '2024-01-18',
          updatedAt: '2024-01-28'
        },
        {
          id: 21,
          category: 'exchange',
          subCategory: 'return',
          detailCategory: 'cost',
          question: '반품 배송비는 누가 부담하나요?',
          answer:
            '제품 하자나 오배송의 경우 무료로 반품 가능하며, 단순 변심의 경우 왕복 배송비를 고객님께서 부담해주셔야 합니다.',
          adoptionCount: 1456,
          createdAt: '2024-01-23',
          updatedAt: '2024-02-03'
        },
        {
          id: 22,
          category: 'exchange',
          subCategory: 'return',
          detailCategory: 'deadline',
          question: '반품 기한이 지났는데 반품이 가능한가요?',
          answer:
            '일반적으로 7일 이내 반품이 가능하나, 제품 하자의 경우 구매일로부터 1년 이내 반품 및 교환이 가능합니다.',
          adoptionCount: 756,
          createdAt: '2024-01-12',
          updatedAt: '2024-01-22'
        },
        {
          id: 23,
          category: 'as',
          subCategory: 'warranty',
          detailCategory: 'period',
          question: '제품 보증 기간은 얼마나 되나요?',
          answer:
            '일반적으로 구매일로부터 1년간 무상 A/S가 제공되며, 제품별로 보증 기간이 다를 수 있습니다. 자세한 내용은 제품 상세페이지를 확인해주세요.',
          adoptionCount: 1345,
          createdAt: '2024-01-28',
          updatedAt: '2024-02-08'
        },
        {
          id: 24,
          category: 'as',
          subCategory: 'repair',
          detailCategory: 'cost',
          question: '보증 기간이 지난 제품 수리 비용은?',
          answer:
            '보증 기간이 지난 제품의 경우 유상 수리가 진행되며, 수리 비용은 부품비와 출장비로 구성됩니다. 정확한 비용은 A/S 신청 시 안내해드립니다.',
          adoptionCount: 923,
          createdAt: '2024-01-20',
          updatedAt: '2024-01-30'
        },
        {
          id: 25,
          category: 'product',
          subCategory: 'appliance',
          detailCategory: 'microwave',
          question: '전자레인지 용량은 어떻게 선택하나요?',
          answer: '1-2인 가구는 20L, 3-4인 가구는 25-30L, 5인 이상 가구는 30L 이상을 권장합니다.',
          adoptionCount: 678,
          createdAt: '2024-01-06',
          updatedAt: '2024-01-16'
        },
        {
          id: 26,
          category: 'product',
          subCategory: 'appliance',
          detailCategory: 'vacuum',
          question: '무선 청소기와 유선 청소기 중 어떤 것이 좋나요?',
          answer:
            '무선 청소기는 이동이 자유로워 편리하지만 배터리 수명에 제한이 있고, 유선 청소기는 강력한 흡입력과 지속적인 사용이 가능합니다. 사용 환경에 따라 선택하시면 됩니다.',
          adoptionCount: 1456,
          createdAt: '2024-01-30',
          updatedAt: '2024-02-10'
        }
      ]
    },
    {
      id: 3,
      name: '어시스턴트3',
      description: '롯데 하이마트 어시스턴트3 설명',
      status: 'inactive',

      faqs: [
        {
          id: 27,
          category: 'product',
          subCategory: 'digital',
          detailCategory: 'laptop',
          question: '노트북 사양은 어떻게 선택하나요?',
          answer:
            '일반 문서 작업은 i5, 8GB RAM으로 충분하며, 영상 편집이나 게임은 i7 이상, 16GB RAM 이상을 권장합니다.',
          adoptionCount: 2341,
          createdAt: '2024-01-04',
          updatedAt: '2024-01-14'
        },
        {
          id: 28,
          category: 'product',
          subCategory: 'digital',
          detailCategory: 'tablet',
          question: '태블릿과 노트북 중 어떤 것을 선택해야 하나요?',
          answer:
            '이동성이 중요하고 간단한 작업이 주라면 태블릿을, 본격적인 작업이나 프로그래밍이 필요하다면 노트북을 권장합니다.',
          adoptionCount: 1567,
          createdAt: '2024-01-11',
          updatedAt: '2024-01-21'
        },
        {
          id: 29,
          category: 'product',
          subCategory: 'digital',
          detailCategory: 'smartphone',
          question: '스마트폰 구매 시 보험 가입이 필요한가요?',
          answer:
            '보험 가입은 선택사항입니다. 화면 파손이나 액정 수리 시 보험에 가입하시면 수리비를 절감할 수 있습니다.',
          adoptionCount: 987,
          createdAt: '2024-01-22',
          updatedAt: '2024-02-02'
        },
        {
          id: 30,
          category: 'product',
          subCategory: 'digital',
          detailCategory: 'earphone',
          question: '무선 이어폰 배터리 수명은?',
          answer:
            '일반적으로 무선 이어폰은 5-8시간 연속 사용이 가능하며, 충전 케이스와 함께 사용 시 총 20-30시간 사용 가능합니다.',
          adoptionCount: 1234,
          createdAt: '2024-01-09',
          updatedAt: '2024-01-19'
        },
        {
          id: 31,
          category: 'order',
          subCategory: 'order',
          detailCategory: 'change',
          question: '주문 후 옵션을 변경할 수 있나요?',
          answer:
            '주문 후 배송 전까지는 옵션 변경이 가능합니다. 마이페이지에서 변경 요청을 하시거나 고객센터로 연락주세요.',
          adoptionCount: 654,
          createdAt: '2024-01-16',
          updatedAt: '2024-01-26'
        },
        {
          id: 32,
          category: 'order',
          subCategory: 'order',
          detailCategory: 'confirm',
          question: '주문이 제대로 들어갔는지 확인하고 싶어요',
          answer:
            '주문 완료 후 주문 확인 이메일과 SMS를 발송해드립니다. 마이페이지 > 주문내역에서도 확인하실 수 있습니다.',
          adoptionCount: 1789,
          createdAt: '2024-01-26',
          updatedAt: '2024-02-06'
        },
        {
          id: 33,
          category: 'delivery',
          subCategory: 'info',
          detailCategory: 'region',
          question: '제주도 배송이 가능한가요?',
          answer:
            '네, 제주도 배송이 가능합니다. 다만 추가 배송비가 발생하며, 배송 소요 시간이 1-2일 더 걸릴 수 있습니다.',
          adoptionCount: 892,
          createdAt: '2024-01-07',
          updatedAt: '2024-01-17'
        },
        {
          id: 34,
          category: 'delivery',
          subCategory: 'info',
          detailCategory: 'time',
          question: '배송 시간대를 선택할 수 있나요?',
          answer:
            '일부 지역에서는 배송 시간대 선택이 가능합니다. 주문 시 배송 옵션에서 선택하실 수 있으며, 선택 가능 여부는 지역에 따라 다릅니다.',
          adoptionCount: 1123,
          createdAt: '2024-01-19',
          updatedAt: '2024-01-29'
        },
        {
          id: 35,
          category: 'exchange',
          subCategory: 'exchange',
          detailCategory: 'deadline',
          question: '교환은 언제까지 가능한가요?',
          answer:
            '상품 수령 후 7일 이내에 교환이 가능합니다. 단, 제품 하자의 경우 구매일로부터 1년 이내 교환이 가능합니다.',
          adoptionCount: 1456,
          createdAt: '2024-01-24',
          updatedAt: '2024-02-04'
        },
        {
          id: 36,
          category: 'exchange',
          subCategory: 'exchange',
          detailCategory: 'cost',
          question: '교환 시 추가 비용이 발생하나요?',
          answer: '제품 하자나 오배송의 경우 무료로 교환해드리며, 단순 변심의 경우 왕복 배송비를 부담해주셔야 합니다.',
          adoptionCount: 756,
          createdAt: '2024-01-13',
          updatedAt: '2024-01-23'
        },
        {
          id: 37,
          category: 'as',
          subCategory: 'repair',
          detailCategory: 'visit',
          question: '방문 수리 서비스가 있나요?',
          answer:
            '네, 대형 가전제품의 경우 방문 수리 서비스를 제공합니다. 고객센터로 연락주시면 방문 일정을 조율해드립니다.',
          adoptionCount: 1345,
          createdAt: '2024-01-27',
          updatedAt: '2024-02-07'
        },
        {
          id: 38,
          category: 'as',
          subCategory: 'repair',
          detailCategory: 'duration',
          question: '수리 기간은 얼마나 걸리나요?',
          answer: '간단한 수리는 당일 또는 1-2일 내 완료되며, 부품이 필요한 경우 1-2주 정도 소요될 수 있습니다.',
          adoptionCount: 923,
          createdAt: '2024-01-21',
          updatedAt: '2024-01-31'
        },
        {
          id: 39,
          category: 'product',
          subCategory: 'appliance',
          detailCategory: 'airpurifier',
          question: '공기청정기 필터 교체 주기는?',
          answer:
            '일반적으로 6개월에서 1년마다 필터 교체를 권장하며, 사용 환경에 따라 다를 수 있습니다. 필터 교체 시기를 알림으로 안내해드립니다.',
          adoptionCount: 1678,
          createdAt: '2024-01-29',
          updatedAt: '2024-02-09'
        },
        {
          id: 40,
          category: 'product',
          subCategory: 'appliance',
          detailCategory: 'ricecooker',
          question: '전기밥솥 용량은 어떻게 선택하나요?',
          answer: '1-2인 가구는 3-5홉, 3-4인 가구는 5-10홉, 5인 이상 가구는 10홉 이상을 권장합니다.',
          adoptionCount: 789,
          createdAt: '2024-01-14',
          updatedAt: '2024-01-24'
        },
        {
          id: 41,
          category: 'product',
          subCategory: 'daily',
          detailCategory: 'diet',
          question: '다이어트 제품은 효과가 있나요?',
          answer: '개인차가 있으며, 규칙적인 운동과 식단 조절과 함께 사용하시면 더 좋은 효과를 기대하실 수 있습니다.',
          adoptionCount: 2341,
          createdAt: '2024-01-17',
          updatedAt: '2024-01-27'
        },
        {
          id: 42,
          category: 'product',
          subCategory: 'daily',
          detailCategory: 'health',
          question: '안마기 사용 시 주의사항은?',
          answer:
            '심장 질환이나 고혈압이 있으신 분은 사용 전 의사와 상담하시기 바랍니다. 한 번에 15-20분 이상 사용하지 않도록 권장합니다.',
          adoptionCount: 1123,
          createdAt: '2024-01-31',
          updatedAt: '2024-02-11'
        }
      ]
    }
  ],
  seoul: [
    {
      id: 1,
      name: '서울 어시스턴트1',
      description: '서울 지점 어시스턴트1 설명',
      status: 'active',
      faqs: [
        {
          id: 1,
          category: 'product',
          subCategory: 'appliance',
          detailCategory: 'refrigerator',
          question: '냉장고 배송은 얼마나 걸리나요?',
          answer: '주문하신 냉장고는 평일 기준 3-5일 내 배송됩니다.',
          adoptionCount: 1245,
          createdAt: '2024-01-05',
          updatedAt: '2024-01-15'
        }
      ]
    }
  ]
}

/**
 * 브랜드별 AI FAQ 어시스턴트 데이터 가져오기
 * @param {string} brandId - 브랜드 ID
 * @returns {Array} 해당 브랜드의 어시스턴트 데이터
 */
export const getAiFaqAssistantData = brandId => {
  return aiFaqAssistantDataByBrand[brandId] || []
}

// 하위 호환성을 위한 export (deprecated)
export const aiFaqAssistantData = aiFaqAssistantDataByBrand.daegu
