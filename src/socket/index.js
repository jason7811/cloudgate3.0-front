/**
 * 소켓 코어 모듈 (STOMP + SockJS)
 * - 싱글톤 STOMP 클라이언트, 연결/구독/콜백 관리
 * - 클라이언트 사이드에서만 동작 (SSR 시 factory null)
 */

import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

// ---------------------------------------------------------------------------
// 연결 콜백 / 메시지 핸들러
// ---------------------------------------------------------------------------
const connectCallbacks = []
const disconnectCallbacks = []
const messageHandlers = []

export const addConnectCallback = callback => {
  connectCallbacks.push(callback)
  if (typeof socket !== 'undefined' && socket?.connected) {
    try {
      callback()
    } catch (e) {
      // 무시
    }
  }
}

export const removeConnectCallback = callback => {
  const idx = connectCallbacks.indexOf(callback)
  if (idx > -1) connectCallbacks.splice(idx, 1)
}

export const addDisconnectCallback = callback => {
  disconnectCallbacks.push(callback)
}

export const removeDisconnectCallback = callback => {
  const idx = disconnectCallbacks.indexOf(callback)
  if (idx > -1) disconnectCallbacks.splice(idx, 1)
}

export const addMessageHandler = handler => {
  messageHandlers.push(handler)
}

export const removeMessageHandler = handler => {
  const idx = messageHandlers.indexOf(handler)
  if (idx > -1) messageHandlers.splice(idx, 1)
}

// ---------------------------------------------------------------------------
// WebSocket Factory (SockJS)
// ---------------------------------------------------------------------------
const getWebSocketFactory = () => {
  if (typeof window === 'undefined') return null
  const apiUrl = process.env.NEXT_PUBLIC_SOCKET_URL
  if (!apiUrl) return null

  let base = apiUrl
  if (base.startsWith('wss://')) base = base.replace(/^wss:/i, 'https:')
  else if (base.startsWith('ws://')) base = base.replace(/^ws:/i, 'http:')
  const sockJSEndpoint = `${base}/api/webSocket`

  return () => {
    const sock = new SockJS(sockJSEndpoint, null, {
      transports: 'websocket',
      timeout: 10000
    })
    sock.onopen = () => {}
    sock.onerror = () => {}
    sock.onclose = () => {}
    sock.onmessage = e => {
      try {
        const msg = typeof e.data === 'string' ? e.data : String(e.data)
        messageHandlers.forEach(h => {
          try {
            h(msg)
          } catch (_) {}
        })
      } catch (_) {}
    }
    return sock
  }
}

// ---------------------------------------------------------------------------
// STOMP 클라이언트
// ---------------------------------------------------------------------------
let socket

const createSocket = () => {
  const webSocketFactory = getWebSocketFactory()
  if (!webSocketFactory) return null

  const client = new Client({
    webSocketFactory,
    reconnectDelay: 5000,
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000,
    onConnect: () => {
      connectCallbacks.forEach(cb => {
        try {
          cb()
        } catch (_) {}
      })
    },
    onDisconnect: () => {
      disconnectCallbacks.forEach(cb => {
        try {
          cb()
        } catch (_) {}
      })
    },
    onStompError: () => {},
    onWebSocketClose: () => {},
    onWebSocketError: () => {},
    debug: () => {}
  })
  return client
}

// 구독 Map: key -> subscription
const subscriptions = new Map()

export const activateSocket = () => {
  if (typeof window === 'undefined') return false
  if (!socket) socket = createSocket()
  if (!socket) return false
  if (socket.active) return true
  socket.activate()
  return true
}

export const getStompClient = () => socket

export const isConnected = () => !!socket?.connected

/**
 * STOMP 구독
 * @param {string} destination - 구독 경로
 * @param {function} callback - (parsedBody, tick) 호출
 * @param {string|null} key - 구독 키 (없으면 destination 사용)
 * @returns {object|null} subscription 또는 연결 대기 시 null
 */
export const subscribe = (destination, callback, key = null) => {
  if (!socket) {
    if (!activateSocket()) return null
  }
  if (!socket.connected) {
    const connectCb = () => {
      try {
        const sub = socket.subscribe(destination, tick => {
          try {
            const body = typeof tick.body === 'string' ? JSON.parse(tick.body) : tick.body
            callback(body, tick)
          } catch (_) {
            callback(tick.body, tick)
          }
        })
        const subKey = key ?? destination
        subscriptions.set(subKey, sub)
        removeConnectCallback(connectCb)
      } catch (_) {}
    }
    addConnectCallback(connectCb)
    return null
  }

  const subKey = key ?? destination
  if (subscriptions.has(subKey)) return subscriptions.get(subKey)

  const sub = socket.subscribe(destination, tick => {
    try {
      const body = typeof tick.body === 'string' ? JSON.parse(tick.body) : tick.body
      callback(body, tick)
    } catch (_) {
      callback(tick.body, tick)
    }
  })
  subscriptions.set(subKey, sub)
  return sub
}

export const unsubscribe = key => {
  const sub = subscriptions.get(key)
  if (sub) {
    sub.unsubscribe()
    subscriptions.delete(key)
    return true
  }
  return false
}

export const unsubscribeByPrefix = prefix => {
  const keys = []
  subscriptions.forEach((sub, k) => {
    if (k.startsWith(prefix)) {
      sub.unsubscribe()
      keys.push(k)
    }
  })
  keys.forEach(k => subscriptions.delete(k))
  return keys.length
}

export const unsubscribeAll = () => {
  subscriptions.forEach(sub => sub.unsubscribe())
  subscriptions.clear()
}

/**
 * STOMP 메시지 발행
 */
export const publish = params => {
  if (socket?.connected && socket.publish) {
    socket.publish(params)
  }
}
