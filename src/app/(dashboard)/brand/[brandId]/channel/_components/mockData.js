/**
 * 채널 연동 목록 Mock 데이터 (브랜드별)
 * status: 'none' (연동 전), 'pending' (요청 중), 'rejected' (반려)
 */
const channelDataByBrand = {
  daegu: [
    {
      id: 1,
      icon: '/images/icon/kakao_counsel_icon.svg',
      title: '카카오 상담톡',
      isLinked: true,
      linkedDate: '2024-01-15'
    },
    {
      id: 2,
      icon: '/images/icon/naver_talk_icon.svg',
      title: '네이버 톡톡',
      isLinked: true,
      linkedDate: '2024-01-20'
    },
    {
      id: 3,
      icon: '/images/icon/kakao_alarm_icon.svg',
      title: '카카오 알림톡',
      isLinked: false,
      status: 'pending' // 요청 중
    },
    {
      id: 4,
      icon: '/images/icon/webchat_icon.svg',
      title: '웹채팅',
      isLinked: false,
      status: 'rejected' // 반려
    },
    {
      id: 5,
      icon: '/images/icon/email_icon.svg',
      title: '이메일',
      isLinked: true,
      linkedDate: '2024-02-01'
    }
  ],
  seoul: [
    {
      id: 1,
      icon: '/images/icon/kakao_counsel_icon.svg',
      title: '카카오 상담톡',
      isLinked: true,
      linkedDate: '2024-01-10'
    },
    {
      id: 2,
      icon: '/images/icon/naver_talk_icon.svg',
      title: '네이버 톡톡',
      isLinked: false,
      status: 'pending'
    },
    {
      id: 3,
      icon: '/images/icon/webchat_icon.svg',
      title: '웹채팅',
      isLinked: true,
      linkedDate: '2024-01-25'
    }
  ]
}

/**
 * 브랜드별 채널 데이터 가져오기
 * @param {string} brandId - 브랜드 ID
 * @returns {Array} 해당 브랜드의 채널 데이터
 */
export const getChannelData = brandId => {
  return channelDataByBrand[brandId] || []
}
