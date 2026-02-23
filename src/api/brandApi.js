import { ca } from 'date-fns/locale'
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
      // 전체 연동 현황 조회 OK
      getAllChannelInfo: data => authRequest.get(`/api/v1/service/brands/${data.brandId}/module-channels`),

      // 채널 연동 생성
      createChannelLink: data => authRequest.post(`/api/v3/brands/${data.brandId}/module-channels`, data.sendData),

      // 채널 연동 삭제
      deleteChannelLink: data => authRequest.delete(`/api/v3/module-channels/${data.moduleChannelId}`),

      // 채널 연동 상세 조회
      getLinkedChannelStatus: data => authRequest.get(`/api/v3/module-channels/${data.channelId}`),

      // 웹쳇/챗봇 - 설정 조회/ 저장/ 자동종료 조회/ 저장/ 푸시설정 조회/ 생성/ 수정
      getWebchatSettings: data => authRequest.get(`/api/v3/module-channels/${data.channelId}`),
      saveWebchatSettings: data => authRequest.patch(`/api/v3/brands/${data.brandId}/web-chat`, data.sendData),
      getWebchatAutoClose: data => authRequest.get(`/api/brand/webChatAutoClose/fetch/${data.brandId}`),
      setWebchatAutoClose: data =>
        authRequest.patch(`/api/v3/brands/${data.brandId}/webchat-auto-close`, data.sendData),
      getWebchatPushSettings: data => authRequest.get(`/api/v3/brands/${data.brandId}/push-setting`),
      saveWebchatPushSettings: data =>
        authMultiPartRequest.post(`/api/v3/brands/${data.brandId}/push-setting`, data.sendData),
      updateWebchatPushSettings: data =>
        authMultiPartRequest.patch(`/api/v3/brands/${data.brandId}/push-setting`, data.sendData),

      // 카카오톡 상담톡 - 카테고리 조회 / 연동 신청 / 연동해제
      getKakaoCategories: data => authRequest.get(`/api/v1/kakao-talk-center/categories`, { params: data.sendData }),
      requestTokenSend: data => authRequest.get(`/api/v1/kakao-talk-center/token`, { params: data.sendData }),
      // (requestKakaoConnect removed) 사용처는 `createChannelLink`로 대체합니다.
      // checkActiveChatRoom 확인후 카카오톡 연동해제 (requestKakaoDisconnect removed) 사용처는 `deleteChannelLink`로 대체합니다.
      // 카카오톡 상담톡 - 자동종료 설정 조회/저장
      getKakaoAutoClose: data =>
        authRequest.get(`/api/v3/brands/${data.brandId}/brand-custom-option-map`, {
          params: { definitionName: 'KAKAO_TALK_AUTO_CLOSE' }
        }),
      setKakaoAutoClose: data =>
        authRequest.post(`/api/v3/brands/${data.brandId}/kakao-talk-auto-close`, data.sendData),

      // 카카오톡 알림톡 - 연동 신청 / 연동해제
      // (requestKakaoAlarmConnect removed) 사용처는 `createChannelLink`로 대체합니다.
      // (requestKakaoAlarmDisconnect removed) 사용처는 `deleteChannelLink`로 대체합니다.

      // 네이버톡톡 - 중복체크 / 연동 신청 / 연동해제
      checkNaverDuplicate: data =>
        authRequest.get(`/api/v1/service/brands/${data.brandId}/naver-talk-id/duplication`, {
          params: data.sendData
        }),
      // (requestNaverConnect removed) 사용처는 `createChannelLink`로 대체합니다.
      // (requestNaverDisconnect removed) 사용처는 `deleteChannelLink`로 대체합니다.
      // 네이버 톡톡 - 자동종료 조회/저장 (카카오와 분리)
      getNaverAutoClose: data =>
        authRequest.get(`/api/v3/brands/${data.brandId}/brand-custom-option-map`, {
          params: { definitionName: 'NAVER_TALK_AUTO_CLOSE' }
        }),
      setNaverAutoClose: data =>
        authRequest.post(`/api/v3/brands/${data.brandId}/naver-talk-auto-close`, data.sendData),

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

      // SMS - 연동 신청 / 연동해제/ 파일업로드/ 연동상태 조회
      requestSmsConnect: data =>
        authRequest.post(`/api/channel/sms/${data.brandId}/connect`, { params: data.sendData }),
      requestSmsDisconnect: data =>
        authRequest.post(`/api/channel/sms/${data.brandId}/disconnect`, { params: data.sendData }),
      uploadSmsFile: data => authMultiPartRequest.post(`/api/external/fileUpload/sms-channel`, data.sendData),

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

      // 자동 메시지 - 조회
      getAutoMessage: data => authRequest.get(`/api/brand/autoMessageList`, { params: data.sendData }),
      // 자동 메시지 - 등록, 수정
      addAutoMessage: data =>
        authRequest.post(`/api/brand/addAutoMessage`, data.sendData, { params: { brandId: data.brandId } }),
      // 자동 메시지 - 카카오톡 상담톡 채널 정보 조회
      getKakaoChannelInfo: data => authRequest.get(`/api/v2/module-channels`, { params: data.sendData }),
      // 자동 메시지 - 카카오톡 상담톡 시스템 메시지 조회
      getKakaoAutoMessage: data =>
        authRequest.get(`/api/v1/kakao-talk-center/system-messages`, { params: data.sendData }),
      // 자동 메시지 - 카카오톡 상담톡 시스템 메시지 검수 신청
      addKakaoAutoMessage: data =>
        authRequest.post(`/api/v1/kakao-talk-center/system-messages`, { params: data.sendData }),
      // 자동 메시지 - 카카오톡 상담톡 시스템 메시지 취소
      cancelKakaoAutoMessage: data =>
        authRequest.patch(`/api/v1/kakao-talk-center/system-messages`, { params: data.sendData }),
      // 자동 메시지 - 카카오톡 상담톡 시스템 메시지 삭제
      deleteKakaoAutoMessage: data =>
        authRequest.delete(`/api/v1/kakao-talk-center/system-messages/${data.messageId}`, { params: data.sendData }),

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
      // 설문조사 설정 불러오기 / 설정 저장/ 진행상태 리스트 조회/ 설문진행 상태 조회/ 상태 업데이트/ 상세 조회/  등록/ 수정/ 파일업로드
      getSurveySettings: data =>
        authRequest.get(`/api/v1/service/brands/${data.brandId}/survey-settings`, { params: data.sendData }),
      saveSurveySettings: data => authRequest.post(`/api/brand/customOption/survey/update`, data.sendData),
      getSurveyProgressList: data => authRequest.get(`/api/survey/fetchSurveyListPaging`, { params: data.sendData }),
      getCheckReserved: data => authRequest.get(`/api/survey/checkReserved`, { params: data.sendData }),
      postUpdateSurveyState: data => authRequest.post(`/api/survey/updateSurveyState`, data.sendData),
      getFetchSurvey: data => authRequest.get(`/api/survey/fetch`, { params: data.sendData }),
      postCreateSurvey: data => authRequest.post(`/api/survey/create/${data.brandId}`, data.sendData),
      postUpdateSurvey: data => authRequest.post(`/api/survey/update/${data.brandId}`, data.sendData),
      fileUpload: data => authMultiPartRequest.post(`/api/external/fileUpload`, data.sendData),

      // 브랜드의 설문조사 관련 옵션 조회 (설문조사 설정 불러오기 아닌 다른 거 사용하는 이유: vue 프로젝트 코드 동일하게 하고자)
      getSurveyOptionByBrand: data =>
        authRequest.get(`/api/external/survey/fetchBrandSurveyOption`, { params: data.sendData })
    }
  },

  // AI FAQ 어시스턴트
  faqAssistantApi() {
    return {
      // AI 어시스턴트 - 설정값 조회 / FQA 상세 조회/ 신규등록/ 삭제/ 셈플 엑셀 다운로드/ 설정 저장
      getAIFaqSettings: data => authRequest.get(`/api/v1/service/brands/${data.brandId}/assistance-settings`),
      getAIFaqDetails: data =>
        authRequest.get(`/api/v1/assistance/${data.assistantId}/assistance-faqs`, { params: data.sendData }),
      createAIFaqAssistant: (brandId, formData) =>
        authMultiPartRequest.post(`/api/v3/brands/${brandId}/assistance/bulk`, formData),
      deleteAIFaqAssistants: data => authRequest.delete(`/api/v1/assistance/${data.assistantId}`),
      sampleFaqDownload: () => authMultiPartRequest.get('api/v1/assistance/assistance-faq/excel-sample'),
      saveAIAssistantSettings: (customOptionId, data) =>
        authRequest.patch(`/api/v1/brand-custom-options/${customOptionId}`, data),

      // AI FAQ 어시스턴트 - 어시스턴트명 저장 / 질문 카데고리 조회/ FAQ 삭제/ FAQ 수정/ FAQ 생성/ 카테고리 중복 체크
      saveAIAssistantName: data => authRequest.patch(`/api/v1/assistance/${data.assistantId}`, data.sendData),
      getAIFaqCategories: ({ brandId, majorId, middleId }) =>
        authRequest.get(`/api/v3/brands/${brandId}/faq-categories`, {
          params: {
            ...(majorId !== undefined && { majorId: Number(majorId) }),
            ...(middleId !== undefined && { middleId: Number(middleId) })
          }
        }),
      deleteAIFaq: data => authRequest.delete(`/api/v1/assistance-faq`, { params: data.sendData }),
      editAIFaq: data => authRequest.post(`/api/v1/assistance-faq/${data.categoryId}`, data.sendData),
      createAIFaq: (assistantId, data) => authRequest.post(`/api/v1/assistance/${assistantId}/assistance-faq`, data),
      checkAIFaqDuplicate: data =>
        authRequest.get(`/v3/brands/${data.brandId}/faq-categories/duplication`, { params: data.sendData }),

      // AI FAQ 어시스턴트 - 셈플엑셀 파일 다운로드
      sampleFaqCategoryDownload: () => authRequest.get(`/v3/brands/6550/faq-categories/duplication`),

      // AI FAQ 어시스턴트 - 카테고리 중복 조회 체크
      checkAIFaqCategoryDuplicate: data =>
        authRequest.get(`/api/v3/brands/${data.brandId}/faq-categories/duplication`, { params: data.sendData }),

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
