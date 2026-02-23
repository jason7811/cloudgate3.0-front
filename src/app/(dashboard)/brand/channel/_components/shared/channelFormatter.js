const CHANNEL_ICON_MAP = {
  WEB_CHAT: '/images/icon/webchat_icon.svg',
  SCENARIO: '/images/icon/webchat_icon.svg',
  KAKAO_TALK: '/images/icon/kakao_counsel_icon.svg',
  KAKAO_INSTANT_MESSAGE: '/images/icon/kakao_alarm_icon.svg',
  NAVER_TALK: '/images/icon/naver_talk_icon.svg',
  FACEBOOK_TALK: '/images/icon/facebook_icon.svg',
  MAIL: '/images/icon/email_icon.svg',
  SMS: '/images/icon/message_icon.svg',
  CALL: '/images/icon/call_icon.svg',
  DATA_INSIGHT: '/images/icon/data_insight_icon.svg'
}

const CHANNEL_URL_MAP = {
  WEB_CHAT: '/channel/webchat',
  // SCENARIO: '/channel/scenario',
  KAKAO_TALK: '/channel/kakao-counsel',
  KAKAO_INSTANT_MESSAGE: '/channel/kakao-alarm',
  NAVER_TALK: '/channel/naver-talk',
  SMS: '/channel/message'
  // MAIL: '/channel/mail',
  // CALL: '/channel/call'
}

const STATUS_MAP = {
  APPROVAL: 'linked',
  WAITING_APPROVAL: 'pending',
  REJECTED: 'rejected',
  REJECT: 'rejected',
  CANCEL: 'cancel'
}

export const safeJsonParse = str => {
  if (!str) return null

  try {
    return JSON.parse(str)
  } catch {
    return null
  }
}

export const formatChannelList = apiList => {
  if (!Array.isArray(apiList)) return []

  return apiList.map(item => {
    const channelCode = item.channelName?.code
    const channelApproval = item.channelStatusType?.code
    const dataJson = item.dataJson || safeJsonParse(item.data)

    return {
      id: item.id || null,

      channelType: channelCode?.toLowerCase(),

      icon: CHANNEL_ICON_MAP[channelCode] || '',

      title: item.channelName?.desc || '',

      // isLinked는 승인(APPROVAL) 상태일 때만 true로 처리합니다.
      // (WAITING_APPROVAL / REJECT 등은 연동 전으로 보여야 하므로 false)
      isLinked: STATUS_MAP[channelApproval] === 'linked',

      isWebchatEnable: STATUS_MAP[channelApproval] === 'linked' && dataJson?.use ? true : false, // 웹챗/챗봇 전용: 사용/사용 안함

      status: STATUS_MAP[channelApproval] || 'none',

      linkedDate: item.createDate || null,

      // 원본 데이터 (필요 시 UI에서 사용)
      rawData: dataJson,

      url: CHANNEL_URL_MAP[channelCode] || '',

      parameters: dataJson?.parameters || []
    }
  })
}
