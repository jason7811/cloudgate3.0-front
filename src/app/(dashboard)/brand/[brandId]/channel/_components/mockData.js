/**
 * 채널 연동 목록 Mock 데이터 (브랜드별)
 *
 * 채널별 상태 체계:
 * 1. 웹챗/챗봇: 기본 연동됨, isEnabled로 사용/사용안함 관리 (default: false)
 * 2. 메시지: isLinked로 연동 전/연동 완료 관리, status로 연동 요청 중(pending)/반려(rejected) 관리
 * 3. 카카오톡 상담톡: isLinked로 연동 전/연동 완료 관리
 * 4. 카카오톡 알림톡: status로 연동 전/연동 요청 중(pending)/반려(rejected)/연동 완료 관리
 * 5. 네이버톡톡: isLinked로 연동 전/연동 완료 관리
 * 6. 이메일: isLinked로 연동 전/연동 완료 관리
 *
 * 상태 값:
 * - 연동전: isLinked=false, status 없음 또는 'none'
 * - 연동전(연동요청중): isLinked=false, status='pending'
 * - 연동전(반려): isLinked=false, status='rejected'
 * - 연동완료: isLinked=true
 */
const channelDataByBrand = {
  daegu: [
    {
      id: 1,
      channelType: 'webchat', // 웹챗/챗봇
      icon: '/images/icon/webchat_icon.svg',
      title: '웹챗/챗봇',
      isLinked: true, // 기본적으로 연동되어 있음
      isEnabled: false, // default: 사용 안 함
      linkedDate: '2024-01-25'
    },
    {
      id: 2,
      channelType: 'message',
      icon: '/images/icon/message_icon.svg',
      title: '문자 메시지',
      isLinked: false,
      status: 'pending', // 연동 요청 중
      linkedDate: '2024-01-22'
    },
    {
      id: 3,
      channelType: 'naver_talk',
      icon: '/images/icon/naver_talk_icon.svg',
      title: '네이버 톡톡',
      isLinked: false,
      linkedDate: '2024-01-20'
    },
    {
      id: 4,
      channelType: 'kakao_alarm',
      icon: '/images/icon/kakao_alarm_icon.svg',
      title: '카카오 알림톡',
      isLinked: false,
      status: 'rejected' // 반려
    },
    {
      id: 5,
      channelType: 'kakao_counsel',
      icon: '/images/icon/kakao_counsel_icon.svg',
      title: '카카오 상담톡',
      isLinked: false,
      linkedDate: '2024-01-15'
    },
    {
      id: 6,
      channelType: 'email',
      icon: '/images/icon/email_icon.svg',
      title: '이메일',
      isLinked: true,
      linkedDate: '2024-02-01',
      emails: [
        { email: 'support@example.com', alias: '고객지원' },
        { email: 'info@example.com' }, // 별칭 없음
        { email: 'help@example.com', alias: '도움말' }
      ] // 이메일 리스트 (별칭은 선택사항)
    }
  ],
  seoul: [
    {
      id: 1,
      channelType: 'kakao_counsel',
      icon: '/images/icon/kakao_counsel_icon.svg',
      title: '카카오 상담톡',
      isLinked: true,
      linkedDate: '2024-01-10',
      // 연동 완료 상태 데이터
      kakaoCounselChannelId: '@twc_cloudgate',
      kakaoCounselChannelPhoneNumber: '01012345678',
      authToken: 'AUTH_TOKEN_ABC123XYZ789',
      kakaoCounselChannelProfileKey: 'PROFILE_KEY_1234567890',
      category: 'product',
      subCategory: 'appliance',
      detailCategory: 'refrigerator'
    },
    {
      id: 2,
      channelType: 'naver_talk',
      icon: '/images/icon/naver_talk_icon.svg',
      title: '네이버 톡톡',
      isLinked: false
    },
    {
      id: 3,
      channelType: 'webchat',
      icon: '/images/icon/webchat_icon.svg',
      title: '웹챗/챗봇',
      isLinked: true,
      isEnabled: true, // 서울 지점은 사용 중
      linkedDate: '2024-01-25'
    },
    {
      id: 4,
      channelType: 'message',
      icon: '/images/icon/message_icon.svg',
      title: '메시지',
      isLinked: false,
      status: 'pending' // 연동 요청 중
    },
    {
      id: 5,
      channelType: 'kakao_alarm',
      icon: '/images/icon/kakao_alarm_icon.svg',
      title: '카카오 알림톡',
      isLinked: false,
      status: 'rejected' // 반려 상태
    },
    {
      id: 6,
      channelType: 'email',
      icon: '/images/icon/email_icon.svg',
      title: '이메일',
      isLinked: false,
      emails: [] // 연동 전에는 이메일 없음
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
