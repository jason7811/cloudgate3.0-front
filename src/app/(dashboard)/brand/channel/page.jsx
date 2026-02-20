'use client'

/* React Imports */
import { Suspense, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

/* MUI Imports */
import Grid from '@mui/material/Grid2'

/* Custom Components Imports */
import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import BaseTitleCard from '@brand/components/BaseTitleCard'
import ChannelItem from './_components/ChannelItem'
import WebChatDialog from './_components/webchat/WebChatDialog'
import MessageDialog from './_components/message/MessageDialog'
import KakaoAlarmDialog from './_components/kakao-alarm/KakaoAlarmDialog'
import KakaoCounselDialog from './_components/kakao-counsel/KakaoCounselDialog'
import AutoTimeoutSettingDialog from './_components/kakao-counsel/AutoTimeoutSettingDialog'
import NaverTalkDialog from './_components/naver-talk/NaverTalkDialog'

/* brand API Imports */
import api from '@/api/brandApi'

import { adaptChannelList } from './_components/shared/utils'
import { formatChannelList } from './_components/shared/channelFormatter'

function ChannelPageContent() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')

  const [enableChannelList, setEnableChannelList] = useState([])
  const [disableChannelList, setDisableChannelList] = useState([])
  const [emailChannelList, setEmailChannelList] = useState([])

  useEffect(() => {
    if (!brandId) return

    const fetchChannelInfo = async () => {
      try {
        const res = await api.channelLinkApi().getAllChannelInfo({
          brandId: brandId
        })

        const apiList = res?.data || []
        const adapted = adaptChannelList(apiList)
        const enableFormatted = formatChannelList(adapted.enableList)
        const disableFormatted = formatChannelList(adapted.disableList)

        setEnableChannelList(enableFormatted) // 연동완료
        setDisableChannelList(disableFormatted) // 연동전
        setEmailChannelList(adapted.emailChannelList)
      } catch (error) {
        console.log('채널 리스트 조회 실패', error)

        // 운영 안정성: 실패 시 초기화
        setEnableChannelList([])
        setDisableChannelList([])
        setEmailChannelList([])
      }
    }

    fetchChannelInfo()
  }, [brandId])

  // 연동 완료된 채널
  const linkedChannels = enableChannelList

  // 연동 전 채널
  const unlinkedChannels = disableChannelList

  // 이메일 체널은 별도 분리 - 미사용

  // 모달 상태 관리
  const [openModal, setOpenModal] = useState({ type: null, channel: null })
  const [isAutoTimeoutDialogOpen, setIsAutoTimeoutDialogOpen] = useState(false)
  const [autoTimeoutChannel, setAutoTimeoutChannel] = useState(null)

  // 웹챗 관련 : loading + 설정들
  const [webChatConfig, setWebChatConfig] = useState({
    loading: false,
    settings: null, // getWebchatSettings (channel 단위)
    autoClose: null // getWebchatAutoClose (brand 단위)
  })

  // SMS 관련 : 로딩 + settings (getLinkedChannelStatus 결과 또는 fallback channel)
  const [smsConfig, setSmsConfig] = useState({
    loading: false,
    settings: null
  })

  // 카카오톡 상담톡 관련

  // 안전한 API 호출 헬퍼
  const safeApiCall = async (fn, payload) => {
    try {
      if (typeof fn !== 'function') return null
      const res = await fn(payload)
      return res?.data ?? null
    } catch (err) {
      console.log('safeApiCall error:', err)
      return null
    }
  }

  // channel 객체를 받아 웹챗 관련 3개 설정을 병렬 조회하고 webChatConfig를 업데이트
  const fetchWebChatSettings = async channel => {
    if (!channel || !brandId) return

    // 시작: loading true
    setWebChatConfig(prev => ({ ...prev, loading: true }))

    try {
      const channelApi = api.channelLinkApi()

      // 챗봇 사용유무, 상담 자동종료시간 병렬 조회
      const calls = [
        safeApiCall(channelApi.getWebchatSettings, { channelId: channel.id }),
        safeApiCall(channelApi.getWebchatAutoClose, { brandId })
      ]

      const [settingsData, autoCloseData] = await Promise.all(calls)

      setWebChatConfig({
        loading: false,
        settings: settingsData,
        autoClose: autoCloseData
      })
    } catch (err) {
      // 최후 보루: loading false 및 null 값들로 초기화
      console.log('fetchWebChatSettings error:', err)
      setWebChatConfig({
        loading: false,
        settings: null,
        autoClose: null
      })
    }
  }

  // 채널 상세(공통) 조회: 연동 전(new) 상태면 API 호출하지 않고 채널 자체를 사용,
  // 그 외(연동 요청중 / 반려 / 승인 등)는 API로 상세정보 조회
  // 카카오톡 상담톡/ 카카오톡 알림톡/ SMS/ 네이버톡톡 등에 사용
  const fetchLinkedChannelSettings = async channel => {
    if (!channel) return channel

    // deriveChannelLinkState를 사용해 상태 정규화
    const linkState = deriveChannelLinkState(channel)

    // 연동 전(신규)일 때는 API 호출하지 않음
    if (!linkState.isLinked && linkState.status === 'none') {
      return channel
    }

    if (!brandId) return channel

    try {
      const channelApi = api.channelLinkApi()
      const settingsData = await safeApiCall(channelApi.getLinkedChannelStatus, { channelId: channel.id })
      return settingsData ?? channel
    } catch (err) {
      console.log('fetchLinkedChannelSettings error:', err)
      return channel
    }
  }

  // 핸들러 함수들
  const handleLinkClick = async channel => {
    console.log('연동 클릭', channel)

    // 웹챗/챗봇은 상세 버튼으로 처리
    if (channel.channelType === 'web_chat') {
      return
    }

    // SMS 연동 시작(연동 전)일 때는 조회하지 않고 바로 모달 오픈
    if (channel.channelType === 'sms') {
      // smsConfig는 연동 전이면 fetchSmsSettings를 호출하지 않음(모달에서 채널값을 기반으로 초기화)
      setSmsConfig({ loading: false, settings: null })
      setOpenModal({ type: channel.channelType, channel })
      return
    }

    // 메시지 계열(특히 카카오 알림톡)은 '연동 요청 중' 상태에서 연동 버튼을 눌러도
    // 상세 API(getLinkedChannelStatus)를 호출하여 상세값을 모달에 채워 보여주어야 합니다.
    if (
      (channel.channelType === 'kakao_instant_message' ||
        channel.channelType === 'kakao_talk' ||
        channel.channelType === 'naver_talk') &&
      (channel.status === 'pending' || channel.status === 'rejected')
    ) {
      try {
        // formatChannelList로 포맷된 채널 객체가 넘어오기 때문에 deriveChannelLinkState 기반의 판별은
        // 동작하지 않을 수 있습니다. 여기서는 channel.status(포맷된 값)와 channel.id를 기준으로 상세 조회합니다.

        if (channel.id) {
          const res = await api.channelLinkApi().getLinkedChannelStatus({ channelId: channel.id })
          const settings = res?.data ?? channel
          const normalized = normalizeModalChannel(settings)
          setOpenModal({ type: channel.channelType, channel: normalized })
          return
        }

        // id가 없으면 상세조회 불가하므로 기존 동작으로 폴백
        setOpenModal({ type: channel.channelType, channel })
        return
      } catch (err) {
        console.log('handleLinkClick getLinkedChannelStatus error:', err)
        setOpenModal({ type: channel.channelType, channel })
        return
      }
    }

    setOpenModal({ type: channel.channelType, channel })
  }

  const handleDetailClick = async channel => {
    console.log('상세버튼 클릭', channel)

    // 처리 가능한 채널 타입 목록
    if (
      channel.channelType === 'web_chat' ||
      channel.channelType === 'sms' ||
      channel.channelType === 'kakao_talk' ||
      channel.channelType === 'kakao_instant_message' ||
      channel.channelType === 'naver_talk'
    ) {
      if (channel.channelType === 'web_chat') {
        // 웹챗은 기존 병렬 조회 로직 사용
        await fetchWebChatSettings(channel)
        // webChat 설정은 webChatConfig로 전달하므로 openModal에는 원래 채널 전달
        setOpenModal({ type: channel.channelType, channel })
      } else if (channel.channelType === 'sms') {
        // SMS: 연동전이면 fetchLinkedChannelSettings에서 원본 채널을 반환,
        // 그 외이면 상세 응답을 반환 -> smsConfig에 저장하고 모달로 전달
        const settings = (await fetchLinkedChannelSettings(channel)) ?? channel
        const normalized = normalizeModalChannel(settings)
        setSmsConfig({ loading: false, settings: normalized })
        setOpenModal({ type: channel.channelType, channel: normalized })
      } else if (channel.channelType === 'kakao_talk') {
        // 카카오톡: 연동전이면 fetchLinkedChannelSettings에서 원본 채널을 반환,
        // 그 외이면 상세 응답을 반환 -> 상세 응답을 정규화하여 모달에 전달
        const settings = (await fetchLinkedChannelSettings(channel)) ?? channel
        const normalized = normalizeModalChannel(settings)
        setOpenModal({ type: channel.channelType, channel: normalized })
      } else {
        // 네이버톡톡 및 기타: 공통 규칙 적용
        const settings = (await fetchLinkedChannelSettings(channel)) ?? channel
        // 설정을 정규화하여 모달에 전달
        const normalized = normalizeModalChannel(settings)
        setOpenModal({ type: channel.channelType, channel: normalized })
      }
    }
  }

  const handleCloseModal = async payload => {
    console.log('handleCloseModal payload => ', payload)
    /*
  {
    step: 0, // 0: 사용/미사용, 1:상담자동종료, 2: SDK푸시알림
    action: 'save', // save 다른체널인경우 다양하게 적용가능
    use: 'true' // 사용/미사용 설정값
    channelType: 'web_chat' // 채널 타입 (웹챗 상세에서만 필요)
  }
  */

    if (payload && payload.action === 'refreshChannels') {
      // child에서 연동/해지 후 전체 채널 리스트를 전달하면 부모 상태를 갱신
      try {
        const apiList = payload.apiList || []
        const adapted = adaptChannelList(apiList)
        const enableFormatted = formatChannelList(adapted.enableList)
        const disableFormatted = formatChannelList(adapted.disableList)

        setEnableChannelList(enableFormatted)
        setDisableChannelList(disableFormatted)
        setEmailChannelList(adapted.emailChannelList)
      } catch (error) {
        console.log('채널 리스트 갱신 실패 (from child):', error)
        setEnableChannelList([])
        setDisableChannelList([])
        setEmailChannelList([])
      }
    } else if (payload.action === 'save' && payload.step === 0) {
      // 채널 연동 상태 저장
      try {
        const Data = {
          brandId: brandId,
          sendData: {
            use: payload.use
          }
        }

        const res = await api.channelLinkApi().saveWebchatSettings(Data)

        const apiList = res?.data || []
        const adapted = adaptChannelList(apiList)

        const enableFormatted = formatChannelList(adapted.enableList)

        // console.log('adapted enable', adapted.enableList)
        // console.log('formatted enable', enableFormatted)

        setEnableChannelList(enableFormatted)
      } catch (error) {
        console.log('채널 리스트 조회 실패', error)

        // 운영 안정성: 실패 시 초기화
        setEnableChannelList([])
        setDisableChannelList([])
        setEmailChannelList([])
      }
    } else if (payload.action === 'save' && payload.step === 2) {
      // 상담자동종료 설정 저장 후 처리
      console.log('상담자동종료 설정 저장 후 처리')
    }

    // 전체 모달 닫기
    setOpenModal({ type: null, channel: null })
  }

  const handleGuideClick = channelId => {
    console.log('이용가이드 클릭', channelId)
    // TODO: 이용가이드 모달/페이지
  }

  const handleAutoCloseClick = channel => {
    setAutoTimeoutChannel(channel)
    setIsAutoTimeoutDialogOpen(true)
  }

  const handleCloseAutoTimeoutDialog = () => {
    setIsAutoTimeoutDialogOpen(false)
    setAutoTimeoutChannel(null)
  }

  // 채널 상태를 정규화하여 부모(모달)에서 사용할 isLinked/status를 반환
  const deriveChannelLinkState = channel => {
    if (!channel) return { isLinked: false, status: 'none' }

    // 서버 우선값: channelStatusType.code (권장), fallback: channelStatus.code
    const rawCode = channel?.channelStatusType?.code ?? channel?.channelStatus?.code ?? null
    if (!rawCode) {
      return { isLinked: Boolean(channel?.isLinked), status: 'none' }
    }

    const code = String(rawCode).toUpperCase()
    switch (code) {
      case 'APPROVAL': // 승인/연동완료
      case 'ENABLE': // 샘플: ENABLE 도 승인완료로 쓰일 수 있음
        return { isLinked: true, status: 'none' }
      case 'WAITING_APPROVAL': // 연동 요청 중
        return { isLinked: false, status: 'pending' }
      case 'REJECT': // 반려
        return { isLinked: false, status: 'rejected' }
      case 'CANCEL': // 취소
        return { isLinked: false, status: 'none' }
      default:
        return { isLinked: Boolean(channel?.isLinked), status: 'none' }
    }
  }

  // 모달에 전달할 채널/설정 객체를 정규화하여 항상 isLinked/status 필드를 포함시킴
  const normalizeModalChannel = maybeSettings => {
    if (!maybeSettings) return maybeSettings

    const linkState = deriveChannelLinkState(maybeSettings)

    // 보수적으로 기존 status 값이 있으면 유지하고, 없으면 파생한 값을 사용
    return {
      ...maybeSettings,
      isLinked: linkState.isLinked,
      status: maybeSettings.status ?? linkState.status
    }
  }

  return (
    <>
      <Grid container rowSpacing={6}>
        <Grid size={12}>
          <TitleHeader
            title='채널 연동'
            subtitle='다양한 채널로 유입된 고객 상담을 한 번에 응대하고 관리할 수 있습니다.'
          />
        </Grid>
        <Grid size={12}>
          <BaseTitleCard title='연동 완료' subtitle='연동 완료된 채널을 관리하고 수정할 수 있습니다.'>
            <Grid container spacing={2} size={12}>
              <Grid size='grow'>
                {linkedChannels.length > 0 ? (
                  linkedChannels.map((channel, index) => (
                    <ChannelItem
                      key={channel.id || `${channel.channelType}-${index}`}
                      icon={channel.icon}
                      title={channel.title}
                      linkedDate={channel.linkedDate}
                      rawData={channel.rawData}
                      isLinked={channel.isLinked}
                      channelType={channel.channelType}
                      status={channel.status || 'none'}
                      isWebchatEnable={channel.isWebchatEnable}
                      hasNext={index < linkedChannels.length - 1}
                      onLinkClick={() => handleLinkClick(channel)}
                      onDetailClick={() => handleDetailClick(channel)}
                      onGuideClick={() => handleGuideClick(channel.id)}
                      onAutoCloseClick={() => handleAutoCloseClick(channel)}
                    />
                  ))
                ) : (
                  <ChannelItem icon={null} title='연동 완료된 채널이 없습니다.' isLinked={false} hasNext={false} />
                )}
              </Grid>
            </Grid>
          </BaseTitleCard>
        </Grid>
        <Grid size={12}>
          <BaseTitleCard title='연동 전' subtitle='연동 전 채널을 관리하고 수정할 수 있습니다.'>
            <Grid container spacing={2} size={12}>
              <Grid size='grow'>
                {unlinkedChannels.length > 0 ? (
                  unlinkedChannels.map((channel, index) => (
                    <ChannelItem
                      key={channel.id || `${channel.channelType}-${index}`}
                      icon={channel.icon}
                      title={channel.title}
                      rawData={channel.rawData}
                      isLinked={channel.isLinked}
                      channelType={channel.channelType}
                      status={channel.status || 'none'}
                      hasNext={index < unlinkedChannels.length - 1}
                      onLinkClick={() => handleLinkClick(channel)}
                      onDetailClick={() => handleDetailClick(channel)}
                      onGuideClick={() => handleGuideClick(channel.id)}
                    />
                  ))
                ) : (
                  <ChannelItem icon={null} title='연동 전 채널이 없습니다.' isLinked={false} hasNext={false} />
                )}
              </Grid>
            </Grid>
          </BaseTitleCard>
        </Grid>
      </Grid>

      {/* 모달들 */}

      {/* 웹챗/챗봇 모달 */}
      {openModal.type === 'web_chat' && openModal.channel && (
        <WebChatDialog
          isOpen={openModal.type === 'web_chat'}
          onClose={handleCloseModal}
          status={openModal.channel.status || 'none'}
          isLinked={openModal.channel.isLinked}
          isWebchatEnable={openModal.channel.isWebchatEnable}
          brandId={brandId}
          // 단일 prop으로 통합 전달
          webChatConfig={webChatConfig}
        />
      )}

      {/* 카카오톡 상담톡 모달 */}
      {openModal.type === 'kakao_talk' && openModal.channel && (
        <KakaoCounselDialog
          isOpen={openModal.type === 'kakao_talk'}
          onClose={handleCloseModal}
          status={openModal.channel.status || 'none'}
          isLinked={deriveChannelLinkState(openModal.channel).isLinked}
          channel={openModal.channel}
          brandId={brandId}
        />
      )}

      {/* 카카오톡 알림톡 모달 */}
      {openModal.type === 'kakao_instant_message' && openModal.channel && (
        <KakaoAlarmDialog
          isOpen={openModal.type === 'kakao_instant_message'}
          onClose={handleCloseModal}
          status={openModal.channel.status || 'none'}
          isLinked={openModal.channel.isLinked}
          channel={openModal.channel}
          brandId={brandId}
        />
      )}

      {/* 네이버 톡톡 모달 */}
      {openModal.type === 'naver_talk' &&
        openModal.channel &&
        (() => {
          // 전달된 openModal.channel은 리스트 항목이거나(연동전)
          // 또는 fetchLinkedChannelSettings에서 반환한 상세 객체일 수 있음
          const modalLinkState = deriveChannelLinkState(openModal.channel)

          return (
            <NaverTalkDialog
              isOpen={openModal.type === 'naver_talk'}
              onClose={handleCloseModal}
              status={modalLinkState.status}
              isLinked={modalLinkState.isLinked}
              channel={openModal.channel}
              brandId={brandId} // ← 추가
            />
          )
        })()}

      {/* 문자 메시지 모달 */}
      {openModal.type === 'sms' &&
        openModal.channel &&
        (() => {
          const modalLinkState = deriveChannelLinkState(openModal.channel)

          return (
            <MessageDialog
              isOpen
              onClose={handleCloseModal}
              status={modalLinkState.status}
              isLinked={modalLinkState.isLinked}
              channel={openModal.channel}
              brandId={brandId}
              smsConfig={smsConfig}
            />
          )
        })()}

      {/* 카카오 상담톡, 네이버 톡톡, SMS 자동 종료 설정 모달 */}
      {isAutoTimeoutDialogOpen && autoTimeoutChannel && (
        <AutoTimeoutSettingDialog
          channel={autoTimeoutChannel}
          onClose={handleCloseAutoTimeoutDialog}
          isOpen={isAutoTimeoutDialogOpen}
          brandId={brandId}
        />
      )}
    </>
  )
}

export default function ChannelPage() {
  return (
    <Suspense fallback={<div>로딩 중...</div>}>
      <ChannelPageContent />
    </Suspense>
  )
}
