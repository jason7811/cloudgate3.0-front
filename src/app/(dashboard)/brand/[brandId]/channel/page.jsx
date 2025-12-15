'use client'

import { useParams } from 'next/navigation'
import Grid from '@mui/material/Grid2'
import TitleHeader from '@components/TitleHeader/TitleHeader'
import BaseTitleCard from '@brand/components/BaseTitleCard'
import ChannelItem from './_components/ChannelItem'
import { getChannelData } from './_components/mockData'

export default function ChannelPage() {
  const params = useParams()
  const brandId = params?.brandId

  // 브랜드별 채널 데이터 가져오기
  const channelData = getChannelData(brandId)

  // 연동 완료된 채널
  const linkedChannels = channelData.filter(channel => channel.isLinked === true)

  // 연동 전 채널
  const unlinkedChannels = channelData.filter(channel => channel.isLinked === false)

  // 핸들러 함수들
  const handleLinkClick = channelId => {
    console.log('연동 클릭', channelId)
    // TODO: 연동 로직
  }

  const handleDetailClick = channelId => {
    console.log('상세 클릭', channelId)
    // TODO: 상세 페이지 이동
  }

  const handleGuideClick = channelId => {
    console.log('이용가이드 클릭', channelId)
    // TODO: 이용가이드 모달/페이지
  }

  const handleAutoCloseClick = channelId => {
    console.log('자동 종료 설정 클릭', channelId)
    // TODO: 자동 종료 설정 모달/페이지
  }

  const handleNewEmailClick = channelId => {
    console.log('신규 이메일 클릭', channelId)
    // TODO: 신규 이메일 추가 로직
  }

  return (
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
                    isEnabled={channel.isEnabled}
                    emails={channel.emails || []}
                    hasNext={index < linkedChannels.length - 1}
                    onLinkClick={() => handleLinkClick(channel.id)}
                    onDetailClick={() => handleDetailClick(channel.id)}
                    onGuideClick={() => handleGuideClick(channel.id)}
                    onAutoCloseClick={() => handleAutoCloseClick(channel.id)}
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
                    onLinkClick={() => handleLinkClick(channel.id)}
                    onDetailClick={() => handleDetailClick(channel.id)}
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
  )
}
