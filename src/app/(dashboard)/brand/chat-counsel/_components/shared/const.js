//* 자동 메시지 페이지
export const CHAT_COUNSEL_TAB_TITLE = {
  'counsel category': {
    title: '상담 분류',
    subtitle: '채팅 채널 상담에 대한 상담 분류를 등록/관리할 수 있습니다.'
  },
  'counsel distribution': {
    title: '상담 배분',
    subtitle: '채팅 상담 인입 시 상담사에 배분되는 조건 설정이 가능합니다.'
  },
  'auto message': {
    title: '자동 메시지',
    subtitle: '상담 데스크의 톡 상담 시 상황별로 안내될 자동 메시지를 등록 및 관리할 수 있습니다.'
  }
}

//* 톡 상담 자동 메시지 탭
export const CHAT_MESSAGE_CONFIG = {
  title: '톡 상담 자동 메시지',
  description: '웹챗/챗봇, 네이버톡톡 사용할 자동 메시지를 설정합니다.',
  inputs: [
    {
      name: '상담 인사말',
      required: true,
      placeholder: '상담 인사말을 입력하세요.',
      maxLength: 200,
      tooltipContent: `상담 시 가장 먼저 보내지는 메시지이며, 
      회사 소개 상담 규정 인사말을 입력하시면 됩니다.`
    },
    {
      name: '상담 연결 메시지',
      required: false,
      placeholder: '상담 연결 메시지를 입력하세요',
      maxLength: 200,
      tooltipContent: '상담사가 상담을 시작하게 됐을 때 보내지는 메시지입니다.'
    },
    {
      name: '상담 대기 메시지',
      required: false,
      placeholder: '상담 대기 메시지를 입력하세요',
      maxLength: 200,
      tooltipContent: '고객이 상담사 연결을 기다릴 때 보내지는 메시지입니다.'
    },
    {
      name: '근무 시간 외 안내 메시지',
      required: false,
      placeholder: '근무 시간 외 안내 메시지를 입력하세요',
      maxLength: 200,
      tooltipContent: `근무 시간이 아닌 경우 보내지며, 
      근무 시간 외 상담 접수 사용 설정 시에도 적용됩니다.`
    },
    {
      name: '상담 종료 메시지',
      required: false,
      placeholder: '상담 종료 메시지를 입력하세요',
      maxLength: 200,
      tooltipContent: '상담사가 채팅을 종료할 경우 보내지는 메시지입니다.'
    }
  ]
}

// * 카카오톡 상담톡 연동 상태
export const KAKAO_COUNSEL_LINK_STATUS = {
  LINKED: 'LINKED', // 연동 완료
  PENDING: 'PENDING', // 승인 요청 중
  REJECTED: 'REJECTED', // 반려
  NEEDS_LINK: 'NEEDS_LINK', // 연동 필요
  CANCEL: 'CANCEL' // 취소
}

// * 카카오톡 상담톡 자동 메시지 탭
export const KAKAO_MESSAGE_CONFIG = {
  title: '카카오톡 상담톡 자동 메시지',
  description:
    '카카오톡 상담톡에서 사용할 자동(시스템) 메시지를 등록할 수 있으며, 내용 입력 후 신청하기 클릭 시 카카오 측에서 승인 처리를 진행합니다.',
  infoBoxContent: [
    {
      title: '카카오톡 상담톡 시스템 메시지 안내',
      content: `∙ 시스템 메시지는 프로필별 1종만 이용 가능하며, 신규 메시지를 승인받은 경우 최종 승인 메시지로 적용되고 이전에 승인된 메시지는 중지 상태가 됩니다.
      ∙ 별도로 승인된 메시지가 없을 경우, 카카오톡 상담톡 기본 메시지가 전송되며, 광고성 메시지 또는 시스템 메시지별 목적에 맞지 않는 메시지 입력 시 반려됩니다.
      ∙ 고객이 상담을 직접 종료할 때만 카카오톡 상담톡 자동 메시지의 상담 종료 메시지가 전송됩니다.
      ∙ 운영 일정 외 상담 접수 불가 등에는 카카오톡 상담톡 자동 메시지의 상담 종료 메시지가 아닌 톡 상담 자동 메시지의 상담 종료 메시지가 전송됩니다.`
    }
  ],
  inputs: [
    {
      name: '상담 인사말',
      required: true,
      placeholder: '상담 인사말을 입력하세요.',
      maxLength: 200,
      tooltipContent: `상담 시 가장 먼저 보내지는 메시지이며, 
      회사 소개 상담 규정 인사말을 입력하시면 됩니다.`
    }
  ],
  statusInfo: `∙ 승인 요청 전: 카카오에서 제공하는 기본 메시지 사용 상태입니다.
  ∙ 검수 요청: 카카오에서 검수 중인 상태로 수정이 불가능합니다.
  ∙ 승인 완료 : 검수가 완료되어 사용이 가능한 상태입니다.
  ∙ 반려 : 검수 과정 또는 이슈가 있어 반려된 상태입니다.`,
  statusMenuList: [
    {
      icon: 'tabler-message',
      text: '상담 시작 [ST]',
      value: 'start',
      textCount: 50,
      maxCount: 200
    },
    {
      icon: 'tabler-message',
      text: '상담 불가 [S1]',
      value: 'unavailable',
      textCount: 50,
      maxCount: 200
    },
    {
      icon: 'tabler-message',
      text: '상담 부재 [S2]',
      value: 'absent',
      textCount: 50,
      maxCount: 200
    },
    {
      icon: 'tabler-message',
      text: '무응답 종료 [S3]',
      value: 'no-response',
      textCount: 50,
      maxCount: 200
    },
    {
      icon: 'tabler-message',
      text: '상담 대기 [S4]',
      value: 'waiting',
      textCount: 50,
      maxCount: 200
    },
    {
      icon: 'tabler-message',
      text: '상담 종료 [ED]',
      value: 'end',
      textCount: 50,
      maxCount: 200
    },
    {
      icon: 'tabler-message',
      text: '응답 실패 [ER]',
      value: 'response-error',
      textCount: 50,
      maxCount: 200
    }
  ],
  alertMessage: {
    VENDOR_NOT_ENTERED: {
      title: '',
      message: `상담 시작란에 #{위탁사명} 입력, 위탁사 저장 안내, 종료 방법 안내는
      필수 입력 사항입니다.`,
      process: ''
    },
    BUTTON_NOT_ENTERED: {
      title: '버튼 입력 정보를 확인해 주세요. ',
      message: '버튼 사용이 필요 없는 경우, 추가된 버튼을 제거해 주세요.',
      process: ''
    },
    SUCCESS_REQUEST: {
      title: '카카오톡 상담톡 시스템 메시지 검수 요청을 신청합니다.',
      message: '검수 요청 단계에서는 수정이 불가하며,\n수정을 원할 시 검수 요청 취소 후 다시 신청해야 합니다.',
      process: ''
    }
  },
  defaultStartMessage: `1:1채팅을 요청하셨습니다.
채팅 내용은 상담 품질 관리를 위해 #{위탁사명}에 저장됩니다.
상담을 시작하려면 메시지를 입력해주세요.
채팅을 원치 않으시면 '!종료'를 입력해주세요. (카톡)`
}
