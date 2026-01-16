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

export const KAKAO_MESSAGE_CONFIG = {
  title: '카카오톡 상담톡 자동 메시지',
  description:
    '카카오톡 상담톡에서 사용할 자동(시스템) 메시지를 등록할 수 있으며, 내용 입력 후 신청하기 클릭 시 카카오 측에서 승인 처리를 진행합니다.',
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
  status: `∙ 승인 요청 전: 카카오에서 제공하는 기본 메시지 사용 상태입니다.
  ∙ 검수 요청: 카카오에서 검수 중인 상태로 수정이 불가능합니다.
  ∙ 승인 완료 : 검수가 완료되어 사용이 가능한 상태입니다.
  ∙ 반려 : 검수 과정 또는 이슈가 있어 반려된 상태입니다.`
}
