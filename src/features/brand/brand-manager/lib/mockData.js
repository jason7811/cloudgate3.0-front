/**
 * 상담 공지사항 Mock 데이터 (브랜드별)
 */
const tableDataByBrand = {
  daegu: [
    {
      id: 1,
      category: '공지',
      title: '상담 공지사항 제목 1',
      content: '상담 공지사항 내용 1입니다. 중요한 안내사항을 확인해주세요.',
      registeredDate: '2024-01-15 14:30',
      isExposed: true,
      isPinned: true
    },
    {
      id: 2,
      category: '안내',
      title: '상담 공지사항 제목 2',
      content: '상담 공지사항 내용 2입니다. 새로운 기능이 추가되었습니다.',
      registeredDate: '2024-01-14 16:45',
      isExposed: true,
      isPinned: false
    },
    {
      id: 3,
      category: '공지',
      title: '상담 공지사항 제목 3',
      content: '상담 공지사항 내용 3입니다. 시스템 점검이 예정되어 있습니다.',
      registeredDate: '2024-01-13 09:20',
      isExposed: false,
      isPinned: true
    },
    {
      id: 4,
      category: '안내',
      title: '상담 공지사항 제목 4',
      content: '상담 공지사항 내용 4입니다. 이용약관이 변경되었습니다.',
      registeredDate: '2024-01-12 11:15',
      isExposed: true,
      isPinned: false
    },
    {
      id: 5,
      category: '공지',
      title: '상담 공지사항 제목 5',
      content: '상담 공지사항 내용 5입니다. 이벤트 안내입니다.',
      registeredDate: '2024-01-11 13:50',
      isExposed: false,
      isPinned: false
    },
    {
      id: 6,
      category: '안내',
      title: '상담 공지사항 제목 6',
      content: '상담 공지사항 내용 6입니다. 서비스 이용 가이드를 확인해주세요.',
      registeredDate: '2024-01-10 15:30',
      isExposed: true,
      isPinned: false
    },
    {
      id: 7,
      category: '공지',
      title: '상담 공지사항 제목 7',
      content: '상담 공지사항 내용 7입니다. 보안 업데이트가 완료되었습니다.',
      registeredDate: '2024-01-09 10:25',
      isExposed: true,
      isPinned: true
    },
    {
      id: 8,
      category: '안내',
      title: '상담 공지사항 제목 8',
      content: '상담 공지사항 내용 8입니다. 새로운 서비스가 오픈되었습니다.',
      registeredDate: '2024-01-08 17:40',
      isExposed: false,
      isPinned: false
    },
    {
      id: 9,
      category: '공지',
      title: '상담 공지사항 제목 9',
      content: '상담 공지사항 내용 9입니다. 정기 점검 안내입니다.',
      registeredDate: '2024-01-07 08:10',
      isExposed: true,
      isPinned: false
    },
    {
      id: 10,
      category: '안내',
      title: '상담 공지사항 제목 10',
      content: '상담 공지사항 내용 10입니다. 이용자 여러분께 감사드립니다.',
      registeredDate: '2024-01-06 12:55',
      isExposed: true,
      isPinned: false
    },
    {
      id: 11,
      category: '공지',
      title: '상담 공지사항 제목 11',
      content: '상담 공지사항 내용 11입니다. 개인정보 처리방침이 변경되었습니다.',
      registeredDate: '2024-01-05 14:20',
      isExposed: false,
      isPinned: false
    },
    {
      id: 12,
      category: '안내',
      title: '상담 공지사항 제목 12',
      content: '상담 공지사항 내용 12입니다. 새로운 기능을 사용해보세요.',
      registeredDate: '2024-01-04 16:35',
      isExposed: true,
      isPinned: false
    },
    {
      id: 13,
      category: '공지',
      title: '상담 공지사항 제목 13',
      content: '상담 공지사항 내용 13입니다. 서비스 이용 시 주의사항을 확인해주세요.',
      registeredDate: '2024-01-03 09:45',
      isExposed: false,
      isPinned: false
    },
    {
      id: 14,
      category: '안내',
      title: '상담 공지사항 제목 14',
      content: '상담 공지사항 내용 14입니다. 이벤트 당첨자 발표입니다.',
      registeredDate: '2024-01-02 11:30',
      isExposed: true,
      isPinned: false
    },
    {
      id: 15,
      category: '공지',
      title: '상담 공지사항 제목 15',
      content: '상담 공지사항 내용 15입니다. 신년 이벤트가 시작되었습니다.',
      registeredDate: '2024-01-01 13:15',
      isExposed: true,
      isPinned: false
    },
    {
      id: 16,
      category: '안내',
      title: '상담 공지사항 제목 16',
      content: '상담 공지사항 내용 16입니다. 이용약관 변경 사항을 확인해주세요.',
      registeredDate: '2024-01-00 15:50',
      isExposed: false,
      isPinned: false
    },
    {
      id: 17,
      category: '공지',
      title: '상담 공지사항 제목 17',
      content: '상담 공지사항 내용 17입니다. 연말 정산 안내입니다.',
      registeredDate: '2023-12-31 10:05',
      isExposed: true,
      isPinned: false
    },
    {
      id: 18,
      category: '안내',
      title: '상담 공지사항 제목 18',
      content: '상담 공지사항 내용 18입니다. 새해 복 많이 받으세요.',
      registeredDate: '2023-12-30 14:40',
      isExposed: true,
      isPinned: false
    },
    {
      id: 19,
      category: '공지',
      title: '상담 공지사항 제목 19',
      content: '상담 공지사항 내용 19입니다. 시스템 업데이트가 완료되었습니다.',
      registeredDate: '2023-12-29 08:25',
      isExposed: false,
      isPinned: false
    },
    {
      id: 20,
      category: '안내',
      title: '상담 공지사항 제목 20',
      content: '상담 공지사항 내용 20입니다. 고객센터 운영 시간이 변경되었습니다.',
      registeredDate: '2023-12-28 12:10',
      isExposed: true,
      isPinned: false
    }
  ],
  seoul: [
    {
      id: 1,
      category: '공지',
      title: '서울 지점 상담 공지사항 제목 1',
      content: '서울 지점 상담 공지사항 내용 1입니다.',
      registeredDate: '2024-01-15 14:30',
      isExposed: true,
      isPinned: true
    },
    {
      id: 2,
      category: '안내',
      title: '서울 지점 상담 공지사항 제목 2',
      content: '서울 지점 상담 공지사항 내용 2입니다.',
      registeredDate: '2024-01-14 16:45',
      isExposed: true,
      isPinned: false
    }
  ]
}

/**
 * 브랜드별 상담 공지사항 데이터 가져오기
 * @param {string} brandId - 브랜드 ID
 * @returns {Array} 해당 브랜드의 상담 공지사항 데이터
 */
export const getTableData = brandId => {
  return tableDataByBrand[brandId] || []
}

// 하위 호환성을 위한 export (deprecated)
export const tableData = tableDataByBrand.daegu
