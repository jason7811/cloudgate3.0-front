const CHANNEL_DESC_OVERRIDE = {
  SMS: '문자 메시지 (SMS/LMS/MMS)',
  CALL: '콜',
  KT_CALL: '콜',
  FACEBOOK_TALK: '페이스북 메신저',
  WEB_CHAT: '웹챗',
  DATA_INSIGHT: 'DATA Insight',
  MAIL: '이메일'
}

const STATUS_DESC_OVERRIDE = {
  WAITING_APPROVAL: '연동 요청중',
  WAITING: '연동 요청중',
  REJECT: '반려',
  CANCEL: '',
  REQUEST_CONFIRM: '승인 신청 중',
  CONFIRM: '신청 완료'
}

const EXCLUDE_CHANNEL_CODES = new Set(['CALL', 'KT_CALL', 'FACEBOOK_TALK', 'DATA_INSIGHT', 'MAIL', 'SCENARIO', 'SMS'])

export const adaptChannelList = (apiList = [], urlList = null) => {
  let emailChannelList = []
  let enableTempList = []
  let disableTempList = []

  apiList.forEach(item => {
    const channelCode = item.channelName?.code
    if (EXCLUDE_CHANNEL_CODES.has(channelCode)) return

    if (CHANNEL_DESC_OVERRIDE[channelCode]) {
      item.channelName.desc = CHANNEL_DESC_OVERRIDE[channelCode]
    }

    // eMAIL 처리
    if (channelCode === 'MAIL') {
      if (item.data) {
        emailChannelList.push(item)
        item.mailAccounts = emailChannelList.length
      }
    }

    const statusCode = item.channelStatusType?.code
    item.isUseEnabled = Boolean(item.dataJson?.use)

    if (STATUS_DESC_OVERRIDE[statusCode] !== undefined) {
      item.channelStatusType.desc = STATUS_DESC_OVERRIDE[statusCode]
    }

    // enable / disable 분리
    if (statusCode === 'APPROVAL') {
      enableTempList.push(item)
    } else {
      disableTempList.push(item)
    }
  })

  return {
    enableList: removeDuplicateByCode(enableTempList),
    disableList: removeDuplicateByCode(disableTempList),
    emailChannelList
  }
}

const removeDuplicateByCode = list => {
  return [...list]
    .reverse()
    .filter((item, idx, arr) => arr.findIndex(v => v.channelName?.code === item.channelName?.code) === idx)
    .reverse()
}
