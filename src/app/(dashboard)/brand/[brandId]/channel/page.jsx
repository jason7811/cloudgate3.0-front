'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import Grid from '@mui/material/Grid2'
import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import BaseTitleCard from '@brand/components/BaseTitleCard'
import ChannelItem from './_components/ChannelItem'
import { getChannelData } from './_components/mockData'
import WebChatDialog from './_components/webchat/WebChatDialog'
import MessageDialog from './_components/message/MessageDialog'
import KakaoAlarmDialog from './_components/kakao-alarm/KakaoAlarmDialog'
import KakaoCounselDialog from './_components/kakao-counsel/KakaoCounselDialog'
import AutoTimeoutSettingDialog from './_components/kakao-counsel/AutoTimeoutSettingDialog'
import NaverTalkDialog from './_components/naver-talk/NaverTalkDialog'
import EmailDialog from './_components/email/EmailDialog'

export default function ChannelPage() {
  const params = useParams()
  const brandId = params?.brandId

  // 브랜드별 채널 데이터 가져오기
  const channelData = getChannelData(brandId)

  // 연동 완료된 채널
  const linkedChannels = channelData.filter(channel => channel.isLinked === true)

  // 연동 전 채널
  const unlinkedChannels = channelData.filter(channel => channel.isLinked === false)

  // 모달 상태 관리
  const [openModal, setOpenModal] = useState({ type: null, channel: null })
  const [isAutoTimeoutDialogOpen, setIsAutoTimeoutDialogOpen] = useState(false)
  const [autoTimeoutChannel, setAutoTimeoutChannel] = useState(null)

  // 핸들러 함수들
  const handleLinkClick = channel => {
    // 웹챗/챗봇, 메시지는 상세 버튼으로 처리되므로 여기서는 나머지 채널만 처리
    if (channel.channelType !== 'webchat' && channel.channelType !== 'message') {
      setOpenModal({ type: channel.channelType, channel })
    }
  }

  const handleDetailClick = channel => {
    // 웹챗/챗봇, 메시지, 이메일, 카카오 상담톡은 상세 버튼으로 모달 열기
    if (
      channel.channelType === 'webchat' ||
      channel.channelType === 'message' ||
      channel.channelType === 'email' ||
      channel.channelType === 'kakao_counsel'
    ) {
      setOpenModal({ type: channel.channelType, channel })
    }
  }

  const handleCloseModal = () => {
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

  const handleNewEmailClick = channelId => {
    console.log('신규 이메일 클릭', channelId)
    // TODO: 신규 이메일 추가 로직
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
                      key={channel.id}
                      icon={channel.icon}
                      title={channel.title}
                      linkedDate={channel.linkedDate}
                      isLinked={channel.isLinked}
                      channelType={channel.channelType}
                      status={channel.status || 'none'}
                      isEnabled={channel.isEnabled}
                      emails={channel.emails || []}
                      hasNext={index < linkedChannels.length - 1}
                      onLinkClick={() => handleLinkClick(channel)}
                      onDetailClick={() => handleDetailClick(channel)}
                      onGuideClick={() => handleGuideClick(channel.id)}
                      onAutoCloseClick={() => handleAutoCloseClick(channel)}
                      onNewEmailClick={() => handleNewEmailClick(channel.id)}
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
                      key={channel.id}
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
      {openModal.type === 'webchat' && openModal.channel && (
        <WebChatDialog
          isOpen={openModal.type === 'webchat'}
          onClose={handleCloseModal}
          status={openModal.channel.status || 'none'}
          isLinked={openModal.channel.isLinked}
          isEnabled={openModal.channel.isEnabled}
        />
      )}

      {/* 문자 메시지 모달 */}
      {openModal.type === 'message' && openModal.channel && (
        <MessageDialog
          isOpen={openModal.type === 'message'}
          onClose={handleCloseModal}
          status={openModal.channel.status || 'none'}
          isLinked={openModal.channel.isLinked}
        />
      )}

      {/* 카카오 알림톡 모달 */}
      {openModal.type === 'kakao_alarm' && openModal.channel && (
        <KakaoAlarmDialog
          isOpen={openModal.type === 'kakao_alarm'}
          onClose={handleCloseModal}
          status={openModal.channel.status || 'none'}
          isLinked={openModal.channel.isLinked}
        />
      )}

      {/* 카카오 상담톡 모달 */}
      {openModal.type === 'kakao_counsel' && openModal.channel && (
        <KakaoCounselDialog
          isOpen={openModal.type === 'kakao_counsel'}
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
        />
      )}

      {/* 이메일 모달 */}
      {openModal.type === 'email' && openModal.channel && (
        <EmailDialog
          isOpen={openModal.type === 'email'}
          onClose={handleCloseModal}
          status={openModal.channel.status || 'none'}
          isLinked={openModal.channel.isLinked}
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
