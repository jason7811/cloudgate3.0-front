'use client'

import { useState, useEffect, useCallback } from 'react'

/**
 * useAlert - 알림 및 다이얼로그 상태 관리 훅
 *
 * @param {object} initialData - 초기 메시지 데이터 (옵셔널)
 * @param {object} options - 다이얼로그 옵션 (옵셔널)
 * @param {boolean} options.isOpen - 외부에서 제어하는 열림 상태
 * @param {function} options.callbackEvent - 다이얼로그 닫을 때 호출될 콜백 함수
 * @param {boolean} options.preventCloseOnBackdrop - 백드롭 클릭 시 닫기 방지
 *
 * @returns {object} { alertOpen, alertMessage, setAlertOpen, showAlert, closeAlert, resetAlert, open, handleClose, close }
 */

export const useAlert = (initialData = { title: '', message: '', process: '' }, options = {}) => {
  const { isOpen, callbackEvent, preventCloseOnBackdrop = false } = options

  // 알림/다이얼로그 상태 관리
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState(initialData)

  // 상태 변경 감지 (디버깅용)
  useEffect(() => {
    console.log('🔍 [useAlert] alertOpen 변경:', alertOpen)
    console.log('🔍 [useAlert] alertMessage 변경:', alertMessage)
  }, [alertOpen, alertMessage])

  // 외부에서 isOpen 변경 시 상태 동기화 (Dialog 기능)
  useEffect(() => {
    if (isOpen !== undefined) {
      setAlertOpen(isOpen)
    }
  }, [isOpen])

  // 직접 닫기 함수 (콜백 지원 - Dialog 기능)
  const close = useCallback(
    (type = 'cancel') => {
      setAlertOpen(false)
      callbackEvent?.(type)
    },
    [callbackEvent]
  )

  // 다이얼로그 닫기 핸들러 (backdrop, escapeKeyDown 처리 - Dialog 기능)
  const handleClose = useCallback(
    (event, reason) => {
      if (preventCloseOnBackdrop && (reason === 'backdropClick' || reason === 'escapeKeyDown')) {
        return
      }

      close('cancel')
    },
    [close, preventCloseOnBackdrop]
  )

  // 알림 표시 (alert 모드)
  const showAlert = data => {
    console.log('🔍 [useAlert] showAlert 호출됨, data:', data)
    setAlertMessage(data)
    setAlertOpen(true)
    console.log('🔍 [useAlert] 상태 업데이트 완료')
  }

  // 알림 닫기 (alert 모드)
  const closeAlert = () => {
    setAlertOpen(false)

    // callbackEvent가 있으면 호출 (다이얼로그 모드)
    if (callbackEvent) {
      callbackEvent('cancel')
    }
  }

  // 알림 초기화 (alert 모드)
  const resetAlert = () => {
    setAlertMessage(initialData)
    setAlertOpen(false)

    if (callbackEvent) {
      callbackEvent('cancel')
    }
  }

  return {
    // 기존 useAlert 반환값
    alertOpen,
    alertMessage,
    setAlertOpen,
    showAlert,
    closeAlert,
    resetAlert,

    // useDialog 반환값 (다이얼로그 모드용)
    open: alertOpen, // 다이얼로그에서 사용할 때는 open으로 사용
    handleClose, // MUI Dialog의 onClose 핸들러
    close // 직접 닫기 함수 (타입과 함께 콜백 호출)
  }
}

/**
 * 사용 예시:
// * 다이얼로그 사용 (메시지 없음)
const { open, handleClose, close } = useAlert(null, {
  isOpen,
  callbackEvent: callbackClose,
  preventCloseOnBackdrop: true
})

// * 메시지 알림 사용
const { alertOpen, showAlert, closeAlert } = useAlert()
 */
