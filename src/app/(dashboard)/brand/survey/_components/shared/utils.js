// 바이트 길이 계산 함수 (한글: 2바이트, 영문/숫자: 1바이트)
export const getByteLength = str => {
  if (!str) return 0

  let byteLength = 0

  for (let i = 0; i < str.length; i++) {
    const char = str.charAt(i)

    // 한글, 한자 등 (유니코드 범위: 0xAC00-0xD7A3, 0x4E00-0x9FFF 등)
    if (/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣|一-龥]/.test(char)) {
      byteLength += 2
    } else {
      // 영문, 숫자, 특수문자 등
      byteLength += 1
    }
  }

  return byteLength
}

// 날짜 포맷팅 (YYYY.MM.DD)
export const formatDate = dateString => {
  const date = new Date(dateString)

  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

/**
 * 기간에 따라 실제 설문조사 상태 계산
 * @param {Object} survey - 설문조사 객체
 * @returns {string} 실제 상태 ('scheduled' | 'in-progress' | 'completed' | 'waiting')
 */
export const getActualSurveyStatus = survey => {
  const now = new Date()
  const startDate = new Date(survey.startDate)
  const endDate = new Date(survey.endDate)

  // waiting 상태는 별도로 관리되는 상태이므로 그대로 유지
  if (survey.surveyStatus === 'WAITING') {
    return 'waiting'
  }

  if (survey.surveyStatus === 'RESERVED') {
    return 'scheduled' // 예정
  } else if (survey.surveyStatus === 'ACTIVE') {
    return 'in-progress' // 진행
  } else if (survey.surveyStatus === 'COMPLETED') {
    return 'completed' // 완료
  }
}

/**
 * 탭 타입에 따라 설문조사 필터링
 * @param {Array} surveys - 설문조사 배열
 * @param {string} filterType - 필터 타입 (tab1: 전체, tab2: 진행, tab3: 대기, tab4: 예정, tab5: 완료)
 * @returns {Array} 필터링된 설문조사 배열
 */
export const filterSurveys = (surveys, filterType) => {
  // 각 설문조사의 실제 상태를 계산하여 필터링
  const surveysWithActualStatus = surveys.map(survey => ({
    ...survey,
    actualStatus: getActualSurveyStatus(survey)
  }))

  switch (filterType) {
    case 'all': // 전체
      // 진행 중인 설문을 최상위에 정렬
      return surveysWithActualStatus.sort((a, b) => {
        if (a.actualStatus === 'in-progress' && b.actualStatus !== 'in-progress') return -1
        if (a.actualStatus !== 'in-progress' && b.actualStatus === 'in-progress') return 1

        return new Date(b.startDate) - new Date(a.startDate)
      })
    case 'in-progress': // 진행
      return surveysWithActualStatus.filter(survey => survey.actualStatus === 'in-progress')
    case 'waiting': // 대기
      return surveysWithActualStatus.filter(survey => survey.actualStatus === 'waiting')
    case 'scheduled': // 예정
      return surveysWithActualStatus.filter(survey => survey.actualStatus === 'scheduled')
    case 'completed': // 완료
      return surveysWithActualStatus.filter(survey => survey.actualStatus === 'completed')
    default:
      return surveysWithActualStatus
  }
}
