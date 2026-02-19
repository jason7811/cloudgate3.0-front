'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import { useRightMenuController } from '../../shared'
import api from '@/api/deskApi'
import ChatMessageList from '../../chat-section/ui/ChatMessageList'
import { getListFromRes } from '../../shared/utils/apiResponseUtils'

const SIZE = 20
const MESSAGE_HISTORIES_BASE = {
  size: SIZE,
  ascending: false
}

/** API 응답 메시지를 ChatMessageList 형식으로 정규화 */
const normalizeHistoryMessage = (item, index) => {
  if (!item || typeof item !== 'object') return null
  const id = item.id ?? item.messageId ?? `history-${index}`
  const content =
    item.content ??
    item.messageContent ??
    (item.messageType === 'TEXT' ? JSON.stringify({ text: item.text ?? item.message ?? '' }) : '')
  const createDate = item.createDate ?? item.createdAt ?? item.sendDate ?? item.regDate ?? ''
  const messageType = item.messageType ?? item.type ?? 'TEXT'
  const senderType = item.senderType ?? (item.agentId != null ? 'AGENT' : 'USER')
  const senderName = item.senderName ?? item.sender ?? item.agentName ?? (senderType === 'USER' ? '고객' : '상담사')
  return {
    id,
    content,
    createDate,
    messageType,
    senderType,
    senderName,
    channelName: item.channelName ?? '',
    sendStatus: item.sendStatus,
    brandName: item.brandName,
    brandImage: item.brandImage ?? item.brandImageUrl
  }
}

const CounselHistoryView = () => {
  const { roomDetail } = useRightMenuController()
  const customer = roomDetail?.customer ?? {}
  const userKey = customer.userKey ?? ''
  const moduleChannelId = roomDetail?.moduleChannel?.id ?? roomDetail?.moduleChannelId

  const [historyMessages, setHistoryMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadMoreLoading, setLoadMoreLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  const brandInfo = useMemo(
    () => ({
      id: roomDetail?.brand?.id ?? null,
      name: roomDetail?.brand?.name ?? null,
      brandIcon: roomDetail?.brand?.brandIcon ?? null
    }),
    [roomDetail?.brand?.id, roomDetail?.brand?.name, roomDetail?.brand?.brandIcon]
  )

  useEffect(() => {
    if (!userKey) {
      setHistoryMessages([])
      setPage(1)
      setHasMore(false)
      return
    }
    setLoading(true)
    setPage(1)
    setHasMore(true)
    const sendData = {
      userKey,
      moduleChannelId: moduleChannelId ?? undefined,
      page: 1,
      ...MESSAGE_HISTORIES_BASE
    }
    api
      .chatRoomTab()
      .getMessageHistories({ sendData })
      .then(res => {
        const list = getListFromRes(res, true)
        const normalized = (Array.isArray(list) ? list : []).map(normalizeHistoryMessage).filter(Boolean)
        const withUniqueKeys = normalized.map((m, i) => ({ ...m, id: `p1-${i}-${m.id}` }))
        setHistoryMessages(withUniqueKeys)
        setHasMore(normalized.length >= SIZE)
      })
      .catch(() => {
        setHistoryMessages([])
        setHasMore(false)
      })
      .finally(() => setLoading(false))
  }, [userKey, moduleChannelId])

  const handleLoadMore = useCallback(() => {
    if (!userKey || loadMoreLoading) return
    const nextPage = page + 1
    setLoadMoreLoading(true)
    const sendData = {
      userKey,
      moduleChannelId: moduleChannelId ?? undefined,
      page: nextPage,
      ...MESSAGE_HISTORIES_BASE
    }
    api
      .chatRoomTab()
      .getMessageHistories({ sendData })
      .then(res => {
        const list = getListFromRes(res, true)
        const normalized = (Array.isArray(list) ? list : []).map(normalizeHistoryMessage).filter(Boolean)
        const withUniqueKeys = normalized.map((m, i) => ({ ...m, id: `p${nextPage}-${i}-${m.id}` }))
        setHistoryMessages(prev => [...withUniqueKeys, ...prev])
        setPage(nextPage)
        setHasMore(normalized.length >= SIZE)
      })
      .finally(() => setLoadMoreLoading(false))
  }, [userKey, moduleChannelId, page, loadMoreLoading])

  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <Box sx={{ flexShrink: 0, px: 2, pb: 3, width: '100%' }}>
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          <Button
            variant='outlined'
            color='primary'
            size='small'
            onClick={handleLoadMore}
            disabled={loading || loadMoreLoading || !userKey}
          >
            {loadMoreLoading ? '불러오는 중...' : '더보기'}
          </Button>
        </Box>
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', p: 2, pt: 0, backgroundColor: 'customColors.chatBg' }}>
        {loading ? (
          <Typography variant='body2' color='text.secondary'>
            상담 내역을 불러오는 중...
          </Typography>
        ) : (
          <ChatMessageList messages={historyMessages} banWords={[]} brandInfo={brandInfo} />
        )}
      </Box>
    </Box>
  )
}

export default CounselHistoryView
