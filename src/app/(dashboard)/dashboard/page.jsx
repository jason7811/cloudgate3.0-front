'use client'

import { useState } from 'react'

import Button from '@mui/material/Button'

import api from '@/api'

export default function DashboardPage() {
  const [loading, setLoading] = useState(false)

  const handleMenusClick = async () => {
    setLoading(true)

    try {
      const menusResponse = await api.auth().menus()

      console.log('=== Menus API 응답 ===')
      console.log('Menus 데이터:', menusResponse.data)
    } catch (error) {
      console.error('=== Menus API 호출 실패 ===')
      console.error('에러:', error)
      console.error('에러 응답:', error.response?.data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>대시보드</h1>
      <p>대시보드 페이지입니다.</p>
      <p>상세 기능 명세에 따라 구현 예정입니다.</p>
      <div style={{ marginTop: '20px' }}>
        <Button variant='contained' onClick={handleMenusClick} disabled={loading}>
          {loading ? '로딩 중...' : 'Menus API 호출'}
        </Button>
      </div>
    </div>
  )
}
