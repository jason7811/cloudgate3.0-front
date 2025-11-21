// 페이지별 에러 코드 매핑
const errorMaps = {
  login: {
    ACCOUNTS_NOT_FOUNT: { title: '로그인 불가', message: '아이디를 찾을 수 없으셈.', process: 'accountsNotFound' }, // id 에러
    FAIL_TO_LOGIN: {
      title: '아이디나 비밀번호가 틀렸습니다.',
      message: '5회 이상 오류 시, 계정이 잠길 수 있습니다.',
      process: 'failToLogin'
    }, // pw 에러
    LOCKED_ACCOUNT: {
      title: '비밀번호를 5회 이상 잘못 입력하셨습니다.',
      message: `가입하신 이메일을 통해 비밀번호를 재설정할 수 있습니다.<br/>메일을 받을 수 없는 경우, 계정 소유자에게 문의해 주세요.`,
      process: 'lockedAccount'
    }, // 계정 잠김
    IS_NOT_LOGIN_PAGE: {
      title: 'isAdmin 키가 없습니다.',
      message: '근데 이게 무슨 오류인가요...?',
      process: 'isNotLoginPage'
    }, // isAdmin키 없을 때
    UNAUTHORIZED_ACCESS_IP: {
      title: '접속 허용된 IP가 아닙니다.',
      message: 'IP등록을 위해 소유자에게 문의해 주세요.',
      process: 'unauthorizedAccessIp'
    }, // 접속 허용하지 않은 ip
    INVALID_OTP_REQUEST: {
      title: '유효성 체크',
      message: '입력시간 초과 또는 유효하지 않은 요청입니다.',
      process: 'invalidOtpRequest'
    }, // 유효하지 않은 요청, 2차 인증값 만료 or 틀렸을 경우
    NEED_OTP_AUTHENTICATION: { title: '', message: '', process: 'needOtpAuthentication' }, // 2차 인증 필요
    NEED_OTP_EMAIL_CONFIRM: { title: '', message: '', process: 'needOtpEmailConfirm' }, // 이메일 확인 필요
    NEED_OTP_AUTHY_RESISTER: { title: '', message: '', process: 'needOtpAuthyResister' }, // authy 등록 필요
    DUPLICATION_ACCESS_EXCEPTION: { title: '', message: '', process: 'duplicationAccessException' }, // 중복 로그인 불가 (이미 로그인 되어잇는 계정에 강제 로그인 시)
    DUPLICATION_LOGIN_EXCEPTION: { title: '', message: '', process: 'duplicationLoginException' }, // 중복 로그인 불가 (강제 로그인 당하는 경우)
    TOKEN_EXPIRED: { title: '', message: '', process: 'tokenExpired' }, // 토큰 만료
    ACCOUNTS_PASSWORD_EXPIRED: { title: '', message: '', process: 'accountsPasswordExpired' }, // 패스워드 변경 90일 만료
    ACCOUNT_PASSWORD_IS_SAME: { title: '', message: '', process: 'accountPasswordIsSame' }, // 90일 비밀번호 변경시 이전과 동일한 비밀번호 입력시
    ACCOUNT_PASSWORD_MODIFY_AUTH_TOKEN_FAIL: { title: '', message: '', process: 'accountPasswordModifyAuthTokenFail' }, // 90일 비밀번호 변경시 입력시간 초과 또는 유효하지 않은 요청
    CERTIFY_EMAIL_EXPIRE: { title: '', message: '', process: 'certifyEmailExpire' } // 90일 비밀번호 변경시 메일 인증 기간 만료
  },

  findEmail: {
    4008: { title: '입력 정보 오류', message: '입력된 회원 정보가 존재하지 않습니다.' },
    5003: { title: '입력 정보 오류', message: '입력된 회원 정보가 존재하지 않습니다.' }
  },

  findPassword: {
    7002: { title: '입력 정보 오류', message: '입력된 회원 정보가 존재하지 않습니다.' }
  },

  dataLearn: {},

  filesTable: {
    4012: { title: '오류가 발생 했습니다.', message: '유효하지 않은 워크플레이스 입니다.' },
    5010: { title: '오류가 발생 했습니다.', message: '파일 삭제에 실패 하였습니다.' }
  },

  faqTable: {
    5001: { title: '데이터 업로드 실패', message: 'DB 오류가 발생했습니다.' },
    5002: { title: '데이터 업로드 실패', message: '내부 오류가 발생했습니다.' },
    5007: { title: '데이터 업로드 실패', message: '워크플레이스ID가 없습니다.' },
    5008: { title: '데이터 업로드 실패', message: '브랜드를 찾을 수 없습니다.' },
    4030: { title: '데이터 업로드 실패', message: '파일이 2MB를 초과했습니다.' },
    4021: { title: '데이터 업로드 실패', message: '파일 포맷에 오류가 있습니다.' },
    4025: { title: '데이터 업로드 실패', message: '전체 용량을 초과했습니다.' },
    4028: { title: '데이터 업로드 실패', message: '파일 내용에 오류가 있습니다.' }
  },

  memberManager: {},

  register: {
    7001: { title: '회원정보 오류', message: '유효하지 않은 회원 정보입니다.\n관리자를 통해 확인해주세요.' },
    4013: { title: '회원정보 오류', message: '유효하지 않은 회원 정보입니다.\n관리자를 통해 확인해주세요.' }
  },

  workplaceManager: {},

  addFaq: {
    4025: {
      title: '데이터 업로드 실패',
      message:
        '업로드 가능한 학습 데이터의 최대 용량은 500MB입니다.\n추가 업로드가 필요하면 관리자에게 업그레이드를 요청해주세요.'
    },
    2026: { title: '데이터 업로드 실패', message: '이미 등록된 데이터입니다.' },
    4020: { title: '데이터 업로드 실패', message: '이미 등록된 데이터입니다.' },
    4026: { title: '데이터 업로드 실패', message: '이미 등록된 데이터입니다.' },
    4027: {
      title: '중복 데이터',
      message: '이미 동일한 질문이 등록되어 있습니다.\n등록 시 기존 답변이 새 내용으로 교체됩니다.\n진행하시겠습니까?'
    },
    4021: { title: '데이터 업로드 실패', message: '이미 등록된 데이터입니다.' },
    4028: { title: '데이터 업로드 실패', message: '파일 내용에 오류가 있습니다.' },
    4031: { title: '데이터 업로드 실패', message: '이미 등록된 데이터입니다.' }
  },

  fileUpload: {
    4025: { title: '데이터 업로드 실패', message: '업로드 가능한 학습 데이터의 최대 용량은 500MB입니다.' },
    2026: { title: '데이터 업로드 실패', message: '이미 등록된 데이터입니다.' },
    4020: { title: '데이터 업로드 실패', message: '이미 등록된 데이터입니다.' },
    4026: { title: '데이터 업로드 실패', message: '이미 등록된 데이터입니다.' },
    4021: { title: '데이터 업로드 실패', message: '이미 등록된 데이터입니다.' }
  },

  memberInfo: {
    6005: {
      title: '오류',
      message:
        '워크플레이스에는 최소 1명의 최고관리자가 반드시 있어야 합니다.\n다른 회원에게 최고관리자 권한을 지정한 후 다시 시도해 주세요.'
    },
    6002: {
      title: '오류',
      message:
        '워크플레이스에는 최소 1명의 최고관리자가 반드시 있어야 합니다.\n다른 회원에게 최고관리자 권한을 지정한 후 다시 시도해 주세요.'
    },
    6003: { title: '오류', message: '탈퇴 처리에 실패하였습니다.\n관리자에게 문의해주세요.' },
    6004: { title: '오류', message: '탈퇴한 사용자입니다.' },
    7002: { title: '오류', message: '회원 정보를 찾을 수 없습니다.' }
  },

  memberInvite: {
    1012: { title: '이메일 초대 실패', message: '워크플레이스 정보가 없습니다.\n확인해주세요.' }
  },

  memberWait: {},

  // 공통
  default: {
    4001: {
      title: '세션 만료',
      message: '일정 시간 동안 활동이 없어 자동으로 로그아웃되었습니다.\n다시 로그인하여 이용해 주세요.',
      process: 'sessionExpired'
    },
    default: { title: '시스템 오류 안내', message: '알 수 없는 오류가 발생했습니다.' }
  }
}

// 에러 코드에 맞는 메시지 객체 반환 (페이지명, 코드)
export function getErrorMessage(page, code) {
  console.log('🔍 [getErrorMessage] 호출:', { page, code, codeType: typeof code })

  const pageMap = errorMaps[page] || {}
  console.log('🔍 [getErrorMessage] pageMap:', pageMap)
  console.log('🔍 [getErrorMessage] pageMap[code]:', pageMap[code])

  if (pageMap[code]) {
    console.log('🔍 [getErrorMessage] pageMap에서 찾음:', pageMap[code])
    return pageMap[code]
  }

  if (errorMaps.default[code]) {
    console.log('🔍 [getErrorMessage] default에서 찾음:', errorMaps.default[code])
    return errorMaps.default[code]
  }

  console.log('🔍 [getErrorMessage] 기본값 반환:', errorMaps.default.default)
  return errorMaps.default.default
}

/**
 * 공통 에러 처리 함수
 * @param {object} error - axios error 객체
 * @param {string} page - 에러맵에서 사용할 페이지명
 * @param {function} showAlert - 알림창 표시 함수
 */
export function handleCommonError(error, page, showAlert) {
  if (typeof showAlert !== 'function') {
    console.warn('showAlert 함수가 전달되지 않았습니다.', { error, page })

    return
  }

  if (error.response) {
    const responseData = error.response.data || {}
    const errorData = responseData.error || responseData
    let code = errorData.code || responseData.code || responseData.errorCode

    if (typeof code === 'string' && !isNaN(code)) {
      code = parseInt(code, 10)
    }

    const { title, message, process = '' } = getErrorMessage(page, code)

    showAlert({
      title,
      message: code
        ? message
        : `${message}\n오류 코드: ${
            code ? `ERR-${code}` : '알 수 없는 오류'
          }\n문제가 지속되면 고객센터에 문의해 주세요.`,
      process // process 값을 그대로 전달
    })
  } else if (error.request) {
    showAlert({
      title: '네트워크 오류',
      message: '서버로부터 응답이 없습니다.\n잠시 후 다시 시도해 주세요.',
      process: ''
    })
  } else {
    showAlert({
      title: '요청 오류',
      message: error.message || '알 수 없는 오류가 발생했습니다.',
      process: ''
    })
  }
}
