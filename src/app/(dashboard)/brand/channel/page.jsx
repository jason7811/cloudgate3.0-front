'use client'

/* React Imports */
import { Suspense, useState, useEffect, useMemo } from 'react'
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

  // 브랜드별 채널 데이터 가져오기
  // const channelData = getChannelData('6737')

  useEffect(() => {
    if (!brandId) return

    const fetchChannelInfo = async () => {
      try {
        const res = await api.channelLinkApi().getAllChannelInfo({
          brandId: brandId
        })

        const apiList = res?.data || []
        const adapted = adaptChannelList(apiList)
        // console.log('채널정보 불러오기 adapted', adapted)
        const enableFormatted = formatChannelList(adapted.enableList)
        const disableFormatted = formatChannelList(adapted.disableList)

        // console.log('adapted enable', adapted.enableList)
        // console.log('formatted enable', enableFormatted)

        setEnableChannelList(enableFormatted)
        setDisableChannelList(disableFormatted)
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
  // const linkedChannels = channelData.filter(channel => channel.isLinked === true)
  const linkedChannels = enableChannelList

  // 연동 전 채널
  // const unlinkedChannels = channelData.filter(channel => channel.isLinked === false)
  const unlinkedChannels = disableChannelList

  // 이메일 체널은 별도 분리

  // 모달 상태 관리
  const [openModal, setOpenModal] = useState({ type: null, channel: null })
  const [isAutoTimeoutDialogOpen, setIsAutoTimeoutDialogOpen] = useState(false)
  const [autoTimeoutChannel, setAutoTimeoutChannel] = useState(null)

  // 웹챗 관련 통합 상태: loading + 설정들
  const [webChatConfig, setWebChatConfig] = useState({
    loading: false,
    settings: null, // getWebchatSettings (channel 단위)
    autoClose: null, // getWebchatAutoClose (brand 단위)
    pushSettings: null // getWebchatPushSettings (brand 단위)
  })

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

      // 챗봇 사용유무, 상담 자동종료시간, SDK 푸시알림 설정 병렬 조회
      const calls = [
        safeApiCall(channelApi.getWebchatSettings, { channelId: channel.id }),
        safeApiCall(channelApi.getWebchatAutoClose, { brandId }),
        safeApiCall(channelApi.getWebchatPushSettings, { brandId })
      ]

      const [settingsData, autoCloseData, pushData] = await Promise.all(calls)

      setWebChatConfig({
        loading: false,
        settings: settingsData,
        autoClose: autoCloseData,
        pushSettings: pushData
      })
    } catch (err) {
      // 최후 보루: loading false 및 null 값들로 초기화
      console.log('fetchWebChatSettings error:', err)
      setWebChatConfig({
        loading: false,
        settings: null,
        autoClose: null,
        pushSettings: null
      })
    }
  }

  // 핸들러 함수들
  const handleLinkClick = channel => {
    console.log('연동 클릭', channel)
    // 웹챗/챗봇은 상세 버튼으로 처리
    // 메시지는 연동 요청 중 상태일 때도 모달 열기
    if (channel.channelType === 'web_chat') {
      return
    }

    // 메시지 채널도 모달 열기
    if (channel.channelType === 'sms') {
      setOpenModal({ type: channel.channelType, channel })
      return
    }

    // 나머지 채널 처리
    setOpenModal({ type: channel.channelType, channel })
  }

  const handleDetailClick = async channel => {
    console.log('상세버튼 클릭', channel)

    if (
      channel.channelType === 'web_chat' ||
      channel.channelType === 'sms' ||
      channel.channelType === 'kakao_talk' ||
      channel.channelType === 'kakao_instant_message' ||
      channel.channelType === 'naver_talk'
    ) {
      if (channel.channelType === 'web_chat') {
        // 웹챗: 상세 열기 전에 설정을 불러옴 (fetch 완료 후 모달 오픈)
        await fetchWebChatSettings(channel)
        setOpenModal({ type: channel.channelType, channel })
      } else {
        setOpenModal({ type: channel.channelType, channel })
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
  }
  */

    if (payload.action === 'save' && payload.step === 0) {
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
        // console.log('채널정보 불러오기 adapted', adapted)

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
                      isLinked={channel.isLinked}
                      channelType={channel.channelType}
                      status={channel.status || 'none'}
                      isEnabled={channel.isEnabled}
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
          isEnabled={openModal.channel.isEnabled}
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
          isLinked={openModal.channel.isLinked}
          channel={openModal.channel}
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
        />
      )}

      {/* 네이버 톡톡 모달 */}
      {openModal.type === 'naver_talk' && openModal.channel && (
        <NaverTalkDialog
          isOpen={openModal.type === 'naver_talk'}
          onClose={handleCloseModal}
          status={openModal.channel.status || 'none'}
          isLinked={openModal.channel.isLinked}
          channel={openModal.channel}
        />
      )}

      {/* 문자 메시지 모달 */}
      {openModal.type === 'sms' && openModal.channel && (
        <MessageDialog
          isOpen={openModal.type === 'sms'}
          onClose={handleCloseModal}
          status={openModal.channel.status || 'none'}
          isLinked={openModal.channel.isLinked}
          channel={openModal.channel}
        />
      )}

      {/* 카카오 상담톡 자동 종료 설정 모달 */}
      {isAutoTimeoutDialogOpen && autoTimeoutChannel && (
        <AutoTimeoutSettingDialog
          isOpen={isAutoTimeoutDialogOpen}
          onClose={handleCloseAutoTimeoutDialog}
          channel={autoTimeoutChannel}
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
