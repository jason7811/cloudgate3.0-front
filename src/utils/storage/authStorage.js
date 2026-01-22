'use client'

import secureLocalStorage from 'react-secure-storage'

const KEY = 'saveId'

// 로그인 시 '아이디 저장' 기능을 위한 localStorage 유틸리티
export const readSavedId = () => {
  const saved = secureLocalStorage.getItem(KEY)

  return saved || null
}

export const writeSavedId = value => {
  secureLocalStorage.setItem(KEY, value)
}
