'use client'

import { useState, useCallback } from 'react'

/**
 * useAlert - AlertTwc 컴포넌트 전용 알림 상태 관리 훅
 *
 * @param {object} initialData - 초기 메시지 데이터 (옵셔널)
 *
 * @returns {object} {
 *   alertOpen, alertMessage, setAlertOpen, showAlert, closeAlert
 * }
 */

export const useAlert = (initialData = { title: '', message: '', process: '' }) => {
  // 알림 상태 관리
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState(initialData)

  // 알림 닫기 함수
  const closeAlert = useCallback(() => {
    setAlertOpen(false)
  }, [])

  // 알림 표시
  const showAlert = useCallback(data => {
    if (data) {
      setAlertMessage(data)
    }

    setAlertOpen(true)
  }, [])

  return {
    alertOpen,
    alertMessage,
    setAlertOpen,
    showAlert,
    closeAlert
  }
}
