'use client'

import { useCallback } from 'react'
import { useAlert } from '@/components/dialog/AlertTwc/useAlert'
import api from '@/api/deskApi'

const DEFAULT_ALERT_OPTIONS = {
  message: '상담을 종료하시겠습니까?',
  useCancel: true,
  setButton: { name: '종료', color: 'primary' }
}

/**
 * 상담 종료 확인 알림 + API 호출 + 성공 시 콜백 공통 훅
 */
export function useCounselEnd({ chatRoomId, onChatRoomClosed }) {
  const { showAlert, alertMessage, alertOpen, closeAlert } = useAlert()

  const openCounselEndAlert = useCallback(
    (opts = {}) => {
      const { beforeOpen, ...alertOpts } = opts
      if (typeof beforeOpen === 'function') beforeOpen()
      setTimeout(() => {
        showAlert({ ...DEFAULT_ALERT_OPTIONS, ...alertOpts })
      }, 0)
    },
    [showAlert]
  )

  const handleCounselEndConfirm = useCallback(
    buttonName => {
      closeAlert()
      if (buttonName !== 'ok' || chatRoomId == null) return
      api
        .chatRoomTab()
        .postCloseChatRoom({ sendData: { chatRoomId: Number(chatRoomId) } })
        .then(res => {
          const code = res?.data?.code
          if (code === 0) {
            onChatRoomClosed?.(chatRoomId)
          }
        })
        .catch(() => {})
    },
    [chatRoomId, onChatRoomClosed, closeAlert]
  )

  return {
    openCounselEndAlert,
    handleCounselEndConfirm,
    alertOpen,
    alertMessage,
    closeAlert
  }
}
