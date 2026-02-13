'use client'

import { useEffect, useRef, useCallback } from 'react'
import { useSelector } from 'react-redux'
import { useTheme } from '@mui/material/styles'
import secureLocalStorage from 'react-secure-storage'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth'
import {
  activateSocket,
  addConnectCallback,
  addDisconnectCallback,
  removeConnectCallback,
  removeDisconnectCallback,
  getStompClient,
  subscribe,
  unsubscribe
} from '@/socket'
import ChatSocketController from '@/app/_provider/ChatSocketController'

const shortenTitle = (title, maxLength = 10) => {
  if (!title || title.length <= maxLength) return title
  return title.substring(0, maxLength) + '...'
}

/**
 * 전역 소켓 컨트롤러 (STOMP)
 * - 로그인 시 소켓 연결, join_msg 전송, system_msg / learn_msg 구독
 * - useChat: true 시 채팅용 ChatSocketController 사용 (실시간 메시지·연결 상태)
 */
export default function SocketController({ useChat = true }) {
  const theme = useTheme()
  const { logout } = useAuth()
  const userInfo = useSelector(state => state.userInfo?.info)
  const isLoggedIn = userInfo?.id != null
  const subscriptionKeysRef = useRef([])

  const showToast = useCallback(
    (type, message) => {
      const color = theme.palette[type]?.main || '#000'
      toast[type](message, {
        style: { padding: '16px', color, border: `1px solid ${color}` }
      })
    },
    [theme]
  )

  const setupSubscriptions = useCallback(() => {
    const stomp = getStompClient()
    if (!stomp?.subscribe) return

    const systemSub = subscribe(
      '/topic/system_msg',
      msg => {
        try {
          if (msg?.info_event === 'join_msg' && msg?.status === 'login') {
            logout('duplicateLogin')
          }
        } catch (_) {}
      },
      'topic-system_msg'
    )
    if (systemSub) subscriptionKeysRef.current.push('topic-system_msg')

    const learnSub = subscribe(
      '/topic/learn_msg',
      data => {
        try {
          const shortTitle = shortenTitle(data?.title)
          if (data?.result === 'success') {
            if (data?.action === 'add') {
              showToast(
                'success',
                data?.multi === 'y' ? 'FAQ 대량 등록이 완료되었습니다.' : `[${shortTitle}] 학습이 완료되었습니다.`
              )
            } else if (data?.action === 'delete') {
              showToast(
                'success',
                data?.multi === 'y' ? 'FAQ 대량 삭제처리 되었습니다.' : `[${shortTitle}] 삭제처리 되었습니다.`
              )
            }
          } else {
            if (data?.action === 'add') showToast('error', `[${shortTitle}] 학습에 실패했습니다.`)
            else if (data?.action === 'delete')
              showToast('error', `[${shortTitle}] 삭제 중 오류가 발생했습니다.\n다시 시도해 주세요`)
          }
        } catch (_) {}
      },
      'topic-learn_msg'
    )
    if (learnSub) subscriptionKeysRef.current.push('topic-learn_msg')
  }, [logout, showToast])

  const handleConnect = useCallback(() => {
    const token = typeof window !== 'undefined' ? secureLocalStorage.getItem('token') : null
    if (token) {
      const stomp = getStompClient()
      if (stomp?.publish) {
        stomp.publish({
          destination: '/app/join_msg',
          body: JSON.stringify({ token })
        })
      }
    }
    setupSubscriptions()
  }, [setupSubscriptions])

  const handleDisconnect = useCallback(() => {
    subscriptionKeysRef.current.forEach(key => unsubscribe(key))
    subscriptionKeysRef.current = []
  }, [])

  useEffect(() => {
    if (!isLoggedIn) return
    const url = process.env.NEXT_PUBLIC_SOCKET_URL
    if (!url) return

    addConnectCallback(handleConnect)
    addDisconnectCallback(handleDisconnect)
    if (getStompClient()?.connected) handleConnect()

    if (!getStompClient()?.active) {
      activateSocket()
    }

    return () => {
      handleDisconnect()
      removeConnectCallback(handleConnect)
      removeDisconnectCallback(handleDisconnect)
    }
  }, [isLoggedIn])

  if (useChat) return <ChatSocketController />
  return null
}
