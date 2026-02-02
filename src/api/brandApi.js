import { authRequest, noAuthRequest, authMultiPartRequest } from './baseApi'

/**
 * 지점(브랜드) API 클라이언트
 *  */
const api = {
  // 지점관리 (브랜드관리) - 기본 설정, 상담 공지사항
  brandManagement() {
    return {
      // 브랜드 생성 OK
      createBrand: data => authRequest.post(`api/v1/work-places/${data.workplaceId}/brands`, data.sendData),
      // 브랜드 삭제 전 상담방 체크 OK
      checkActiveChatRoom: data => authRequest.get('/api/v2/chat-rooms/live', { params: data.sendData }),
      // 브랜드 삭제 OK
      deleteBrand: data => authRequest.delete(`/api/v3/brands/${data.brandId}`),

      // 브랜드 기본값 조회 OK
      getBrandSettings: data => authRequest.get(`/api/v1/service/brands/${data.brandId}/basic-setting`),
      // 기본 설정값 저장(패치) OK
      saveBrandSettings: data => authRequest.patch(`/api/v3/brands/${data.brandId}`, { params: data.sendData }),
      // 티켓 ID 중복체크 OK
      checkDuplicateTid: data => authRequest.get(`/api/ticketBrand/symbol/${data.ticketSymbol}`),

      // 파일 업로드
      fileUpload: data => authMultiPartRequest.post('/api/external/fileUpload', { params: data.formData }),

      // 상담 운영 일정 저장 OK
      saveConsultationSchedule: data =>
        authRequest.patch(`/api/v1/service/brands/${data.brandId}/working-schedules`, data.sendData),

      // 휴무/근무일 관리 저장 OK
      saveWorkdayManagement: data =>
        authRequest.patch(`/api/v3/brands/${data.brandId}/schedule-managements`, { params: data.sendData }),
      // 휴일/근무일 일정 추가 OK
      addWorkdayManagement: data =>
        authRequest.post(`/api/v3/brands/${data.brandId}/schedule-managements`, data.sendData),
      // 휴일/근무일 일정 수정 OK
      updateWorkdayManagement: data =>
        authRequest.patch(`/api/v2/schedule-managements/${data.scheduleId}`, data.sendData),
      // 휴일/근무일 일정 삭제 OK
      deleteWorkdayManagement: data => authRequest.delete(`/api/v2/schedule-managements`, { params: data.sendData }),

      // 상담 대기 안내 설정 저장 OK
      saveWaitNoticeSettings: data =>
        authRequest.patch(`/api/v3/brands/${data.brandId}/waiting-count-message`, data.sendData),

      // 고객 본인 인증 설정 저장 OK
      saveCustomerAuthSettings: data =>
        authRequest.patch(`/api/v1/brand-custom-options/${data.authenticationId}`, data.sendData),

      // 상담 공지 검색 (목록) OK
      searchConsultationNotices: data => authRequest.get(`/api/notice`, { params: data.sendData }),
      // 상담 공지 등록 OK
      createConsultationNotice: data =>
        authRequest.post(`/api/brand/addBrandNotice`, data.sendData, { params: { brandId: data.brandId } }),
      // 상담 공지 수정 OK
      updateConsultationNotice: data => authRequest.post(`/api/notice/editNotice`, data.sendData),
      // 상담 공지 삭제 OK
      deleteConsultationNotice: data => authRequest.delete(`/api/notice`, { params: data.sendData })
    }
  },

  // 채널연동
  channelLinkApi() {
    return {
      // 전체 연동 현황 조회
      getAllChannelInfo: data => authRequest.get(`/api/v1/service/brands/${data.brandId}/module-channels`),

      // 웹챗/챗봇 - 사용 설정 조회/저장
      getWebchatSettings: data => authRequest.get(`/api/channel/webchat/${data.brandId}/settings`),
      saveWebchatSettings: data =>
        authRequest.post(`/api/channel/webchat/${data.brandId}/settings`, { params: data.sendData }),

      // 웹챗/챗봇 - 디자인 설정 조회/저장
      getWebchatDesign: data => authRequest.get(`/api/channel/webchat/${data.brandId}/design`),
      saveWebchatDesign: data =>
        authRequest.post(`/api/channel/webchat/${data.brandId}/design`, { params: data.sendData }),

      // 웹챗/챗봇 - 상담 자동종료 설정 조회/저장
      getWebchatAutoClose: data => authRequest.get(`/api/channel/webchat/${data.brandId}/auto-close`),
      saveWebchatAutoClose: data =>
        authRequest.post(`/api/channel/webchat/${data.brandId}/auto-close`, { params: data.sendData }),

      // 웹챗/챗봇 - 푸시 알람 설정 조회/저장/수정
      getWebchatPushSettings: data => authRequest.get(`/api/channel/webchat/${data.brandId}/push`),
      saveWebchatPushSettings: data =>
        authRequest.post(`/api/channel/webchat/${data.brandId}/push`, { params: data.sendData }),
      updateWebchatPushSettings: data =>
        authRequest.patch(`/api/channel/webchat/${data.brandId}/push`, { params: data.sendData }),

      // 웹챗/챗봇 - 커스텀 파라미터 조회/저장
      getWebchatCustomParams: data => authRequest.get(`/api/channel/webchat/${data.brandId}/custom-params`),
      saveWebchatCustomParams: data =>
        authRequest.post(`/api/channel/webchat/${data.brandId}/custom-params`, { params: data.sendData }),

      // 카카오톡 상담톡 - 카테고리 조회 / 연동 신청 / 연동해제
      getKakaoCategories: data => authRequest.get(`/api/channel/kakao/${data.brandId}/categories`),
      requestKakaoConnect: data =>
        authRequest.post(`/api/channel/kakao/${data.brandId}/connect`, { params: data.sendData }),
      requestKakaoDisconnect: data =>
        authRequest.post(`/api/channel/kakao/${data.brandId}/disconnect`, { params: data.sendData }),

      // 카카오 알림톡 - 연동 신청 / 연동해제
      requestKakaoAlarmConnect: data =>
        authRequest.post(`/api/channel/kakao/${data.brandId}/alarm/connect`, { params: data.sendData }),
      requestKakaoAlarmDisconnect: data =>
        authRequest.post(`/api/channel/kakao/${data.brandId}/alarm/disconnect`, { params: data.sendData }),

      // 네이버톡톡 - 중복체크 / 연동 신청 / 연동해제
      checkNaverDuplicate: data =>
        authRequest.get(`/api/channel/naver/${data.brandId}/duplicate-check`, { params: data.sendData }),
      requestNaverConnect: data =>
        authRequest.post(`/api/channel/naver/${data.brandId}/connect`, { params: data.sendData }),
      requestNaverDisconnect: data =>
        authRequest.post(`/api/channel/naver/${data.brandId}/disconnect`, { params: data.sendData }),

      // 페이스북 메신저 - 연동 신청 / 연동해제
      requestFacebookConnect: data =>
        authRequest.post(`/api/channel/facebook/${data.brandId}/connect`, { params: data.sendData }),
      requestFacebookDisconnect: data =>
        authRequest.post(`/api/channel/facebook/${data.brandId}/disconnect`, { params: data.sendData }),

      // 이메일 - 연동 리스트 조회 / 연결 테스트 / 연동 / 해제
      getEmailIntegrationList: data => authRequest.get('/api/channel/email', { params: data.sendData }),
      testEmailConnection: data => authRequest.post('/api/channel/email/test', { params: data.sendData }),
      connectEmail: data => authRequest.post('/api/channel/email/connect', { params: data.sendData }),
      disconnectEmail: data => authRequest.post('/api/channel/email/disconnect', { params: data.sendData }),

      // SMS - 연동 신청 / 연동해제
      requestSmsConnect: data =>
        authRequest.post(`/api/channel/sms/${data.brandId}/connect`, { params: data.sendData }),
      requestSmsDisconnect: data =>
        authRequest.post(`/api/channel/sms/${data.brandId}/disconnect`, { params: data.sendData }),

      // 콜 설정 - 연동 신청 / KT 콜 내선번호 조회
      requestCallConnect: data =>
        authRequest.post(`/api/channel/call/${data.brandId}/connect`, { params: data.sendData }),
      getKtExtensions: data => authRequest.get(`/api/channel/kt/${data.brandId}/extensions`),

      // 쇼핑몰 연동 - 전체/플랫폼별 상태 조회 및 연동/해제
      getShoppingIntegrationStatus: data => authRequest.get('/api/integrations/shopping', { params: data.sendData }),
      getSmartStoreStatus: data => authRequest.get('/api/integrations/smartstore', { params: data.sendData }),
      requestSmartStoreConnect: data =>
        authRequest.post('/api/integrations/smartstore/connect', { params: data.sendData }),
      requestSmartStoreDisconnect: data =>
        authRequest.post('/api/integrations/smartstore/disconnect', { params: data.sendData }),

      // 기본 통계 - 들어오는 통계 조회
      getList: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/incoming`, { params: data.sendData }),
      getListExcel: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/incoming/excel`, { params: data.sendData })
    }
  },

  // 채팅상담관리 - 자동메시지, 상담분류
  chatConsultManageApi() {
    return {
      // 챗봇 시나리오 목록 조회
      getChatbotScenarios: data => authRequest.get(`/api/chatbot/${data.brandId}/scenarios`),

      // 상담 버튼 설치 - 지원 채널 조회
      getSupportedChannelsForButton: data => authRequest.get(`/api/chat/buttons/${data.brandId}/supported-channels`),

      // 자동 메시지 - 내용 조회/저장/수정
      getAutoMessages: data => authRequest.get(`/api/chat/${data.brandId}/auto-messages`),
      createAutoMessage: data => authRequest.post(`/api/chat/${data.brandId}/auto-messages`, { params: data.sendData }),
      updateAutoMessage: (data, messageId, params) =>
        authRequest.patch(`/api/chat/${data.brandId}/auto-messages/${messageId}`, { params: data.sendData }),

      // 상담분류 - 설정 카테고리 조회/저장
      getConsultCategories: data => authRequest.get(`/api/v1/service/brands/${data.brandId}/categories`),
      saveConsultCategories: data => authRequest.post(`/api/v3/brands/${data.brandId}/categories`, data.sendData),

      // 챗봇 시나리오 - 지원 채널 조회 (별도 엔드포인트)
      getChatbotSupportedChannels: data => authRequest.get(`/api/chatbot/${data.brandId}/supported-channels`),

      // 금칙어 - 목록 조회 / 커스텀 사용 조회 / 추가/수정 / 삭제
      getBannedWords: data => authRequest.get(`/api/chat/${data.brandId}/banned-words`),
      getBannedWordCustomUsage: data => authRequest.get(`/api/chat/${data.brandId}/banned-words/custom-usage`),
      upsertBannedWord: data => authRequest.post(`/api/chat/${data.brandId}/banned-words`, { params: data.sendData }),
      deleteBannedWords: data =>
        authRequest.delete(`/api/chat/${data.brandId}/banned-words`, { params: data.sendData }),

      // 기존 통계(유지) - 들어오는 통계 조회
      getList: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/incoming`, { params: data }),
      getListExcel: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/incoming/excel`, { params: data })
    }
  },

  // 상담관리 - 상담배분, 상담유형, 상담템플릿
  counselManageApi() {
    return {
      // 상담 배분 - 설정 조회/저장
      getDistributionForm: () => authRequest.get(`/api/v1/form/distribution`),
      getDistributionSettings: data => authRequest.get(`/api/v1/service/brands/${data.brandId}/categories`),
      saveDistributionSettings: data => authRequest.patch(`/api/v3/brands/${data.brandId}/distribution`, data.sendData),

      // 상담유형 - 브랜드 정보 조회
      getConsultTypeBrandInfo: data => authRequest.get(`/api/counsel/${data.brandId}/types/brand-info`),

      // 상담유형 - 콜 모듈 체크
      checkCallModule: data => authRequest.get(`/api/counsel/${data.brandId}/call-module/check`),

      // 상담유형 - 목록 / 생성 / 수정 / 삭제
      getConsultTypes: data => authRequest.get(`/api/counsel/${data.brandId}/types`),
      createConsultType: data => authRequest.post(`/api/counsel/${data.brandId}/types`, { params: data.sendData }),
      updateConsultType: data =>
        authRequest.patch(`/api/counsel/${data.brandId}/types/${data.typeId}`, { params: data.sendData }),
      deleteConsultType: data => authRequest.delete(`/api/counsel/${data.brandId}/types`, { params: data.sendData }),

      // 상담템플릿 - 목록 / 등록 / 삭제 / 사용여부 설정
      getConsultTemplates: data => authRequest.get(`/api/counsel/${data.brandId}/templates`),
      createConsultTemplate: data =>
        authRequest.post(`/api/counsel/${data.brandId}/templates`, { params: data.sendData }),
      deleteConsultTemplates: data =>
        authRequest.delete(`/api/counsel/${data.brandId}/templates`, { params: data.sendData }),
      enableConsultTemplate: data =>
        authRequest.post(`/api/counsel/${data.brandId}/templates/${data.templateId}/enable`),
      disableConsultTemplate: data =>
        authRequest.post(`/api/counsel/${data.brandId}/templates/${data.templateId}/disable`),

      // 기존 통계(유지)
      getList: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/incoming`, { params: data.sendData }),
      getListExcel: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/incoming/excel`, { params: data.sendData })
    }
  },

  // 설문조사관리 - 설문조사등록, 설문조사설정, 설문조사 진행상태
  surveyManageApi() {
    return {
      // 설문조사 설정 불러오기
      getSurveySettings: data =>
        authRequest.get(`/api/v1/service/brands/${data.brandId}/survey-settings`, { params: data.sendData }),

      // 설문조사 설정 저장하기
      saveSurveySettings: data => authRequest.post(`/api/brand/customOption/survey/update`, data.sendData),

      // 설문조사 진행상태 리스트 불러오기
      getSurveyProgressList: data => authRequest.get(`/api/survey/fetchSurveyListPaging`, { params: data.sendData }),

      // 설문조사 설문진행 상태인지 체크
      getCheckReserved: data => authRequest.get(`/api/survey/checkReserved`, { params: data.sendData }),

      // 상태 업데이트
      postUpdateSurveyState: data => authRequest.post(`/api/survey/updateSurveyState`, data.sendData),

      // 설문조사 상세 조회
      getFetchSurvey: data => authRequest.get(`/api/survey/fetch`, { params: data.sendData }),

      // 설문조사 등록
      postCreateSurvey: data => authRequest.post(`/api/survey/create/${data.brandId}`, data.sendData),

      // 설문조사 수정
      postUpdateSurvey: data => authRequest.post(`/api/survey/update/${data.brandId}`, data.sendData),

      // 설문조사 등록 시 파일 업로드
      fileUpload: data => authMultiPartRequest.post(`/api/external/fileUpload`, data.sendData),

      // 브랜드의 설문조사 관련 옵션 조회 (설문조사 설정 불러오기 아닌 다른 거 사용하는 이유: vue 프로젝트 코드 동일하게 하고자)
      getSurveyOptionByBrand: data =>
        authRequest.get(`/api/external/survey/fetchBrandSurveyOption`, { params: data.sendData })
    }
  },

  // AI FAQ 어시스턴트
  faqAssistantApi() {
    return {
      // AI 어시스턴트 - 설정값 조회
      getAIFaqSettings: data => authRequest.get(`/api/v1/service/brands/${data.brandId}/assistance-settings`),
      // AI 어시스턴트 - FAQ 상세 항목 조회
      getAIFaqDetails: data =>
        authRequest.get(`/api/v1/assistance/${data.assistantId}/assistance-faqs`, { params: data.sendData }),
      // AI 어시스턴트 신규 등록
      createAIFaqAssistant: (brandId, formData) =>
        authMultiPartRequest.post(`/api/v3/brands/${brandId}/assistance/bulk`, formData),
      // AI 어시스턴트 삭제
      deleteAIFaqAssistants: data => authRequest.delete(`/api/v1/assistance/${data.assistantId}`),
      // AI 어시스턴트 - 셈플엑셀 파일 다운로드
      sampleFaqDownload: () => authMultiPartRequest.get('api/v1/assistance/assistance-faq/excel-sample'),
      // AI 어시스턴트 - 어시스턴트 설정 저장
      saveAIAssistantSettings: (customOptionId, data) =>
        authRequest.patch(`/api/v1/brand-custom-options/${customOptionId}`, data),

      // AI FAQ 어시스턴트 - 어시스턴트명 저장
      saveAIAssistantName: data => authRequest.patch(`/api/v1/assistance/${data.assistantId}`, data.sendData),
      // AI FAQ 어시스턴트 - 질문유형조회
      getAIFaqCategories: ({ brandId, majorId, middleId }) =>
        authRequest.get(`/api/v3/brands/${brandId}/faq-categories`, {
          params: {
            ...(majorId !== undefined && { majorId: Number(majorId) }),
            ...(middleId !== undefined && { middleId: Number(middleId) })
          }
        }),
      // AI FAQ 어시스턴트 - FAQ 삭제
      deleteAIFaq: data => authRequest.delete(`/api/v1/assistance-faq`, { params: data.sendData }),
      // AI FAQ 어시스턴트 - FAQ 수정
      editAIFaq: data => authRequest.post(`/api/v1/assistance-faq/${data.categoryId}`, data.sendData),
      // AI FAQ 어시스턴트 - FAQ 생성
      createAIFaq: (assistantId, data) =>
        authRequest.post(`/api/v1/assistance/${assistantId}/assistance-faq`, { params: data }),
      // AI FAQ 어시스턴트 - 셈플엑셀 파일 다운로드
      sampleFaqCategoryDownload: assistantId =>
        authRequest.get(`/api/v1/assistance/${assistantId}/assistance-faqs/excel`),

      // AI FAQ 어시스턴트 - 카테고리 중복 조회 체크
      checkAIFaqCategoryDuplicate: data =>
        authRequest.get(`/api/v3/brands/${data.brandId}/faq-categories/duplication`, { params: data.sendData }),

      createAIFaqCategory: data => authRequest.post(`/api/ai/faq/categories'`, { params: data.sendData }),
      deleteAIFaqCategories: data => authRequest.delete(`/api/ai/faq/categories`, { params: data.sendData }),

      // AI 챗봇 설정 조회/저장
      getAIChatbotSettings: data => authRequest.get(`/api/ai/chatbot/${data.brandId}/settings`),
      saveAIChatbotSettings: data =>
        authRequest.post(`/api/ai/chatbot/${data.brandId}/settings`, { params: data.sendData }),

      // 기존 통계(유지)
      getList: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/incoming`, { params: data.sendData }),
      getListExcel: data =>
        authRequest.get(`/gateway/v2/ticket/statistics/brand/${data.brandId}/incoming/excel`, { params: data.sendData })
    }
  }
}

export default api
