'use client'

import { useCallback, useRef } from 'react'
import { useAlert } from '@/components/dialog/AlertTwc/useAlert'
import api from '@/api/deskApi'

const PAUSE_ALERT = {
  title: '상담을 보류하시겠습니까?',
  message: `자동 종료 시간이 지나더라도 상담이 종료되지 않고 직접 종료 처리 시 종료됩니다.
(카카오톡 상담톡 및 페이스북 메신저 제외)`,
  process: 'counselPause',
  useCancel: true
}

const RESUME_ALERT = {
  title: '상담을 보류 해제하시겠습니까?',
  message: '보류 해제 시 상담이 다시 시작됩니다.',
  process: 'resumeCounsel',
  useCancel: true
}

/**
 * 상담 보류/재개 공용 훅 (ChatInputField 용)
 * - "열기" 함수가 현재 모드(pause/resume)를 기억
 * - AlertTwc callbackAlertEvent는 handleConfirm 하나로 처리
 */
export function useCounselHoldToggle({ chatRoomId, onSuccess }) {
  const { showAlert, alertMessage, alertOpen, closeAlert } = useAlert()
  const modeRef = useRef(null) // 'pause' | 'resume' | null

  const openPauseAlert = useCallback(
    (overrides = {}) => {
      modeRef.current = 'pause'
      showAlert({ ...PAUSE_ALERT, ...overrides })
    },
    [showAlert]
  )

  const openResumeAlert = useCallback(
    (overrides = {}) => {
      modeRef.current = 'resume'
      showAlert({ ...RESUME_ALERT, ...overrides })
    },
    [showAlert]
  )

  const handleConfirm = useCallback(
    buttonName => {
      closeAlert()
      if (buttonName !== 'ok' || chatRoomId == null) return

      // pause/resume 모두 동일 API(토글) 사용
      api
        .chatRoomTab()
        .toggleChatRoomHold({ chatRoomId: Number(chatRoomId), sendData: {} })
        .then(() => {
          onSuccess?.(chatRoomId, modeRef.current)
        })
        .catch(() => {})
    },
    [chatRoomId, onSuccess, closeAlert]
  )

  return {
    openPauseAlert,
    openResumeAlert,
    handleConfirm,
    alertOpen,
    alertMessage,
    closeAlert
  }
}

