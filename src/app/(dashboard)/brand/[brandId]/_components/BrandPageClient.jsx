'use client'

import { useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import tabBoxData from '@brand/config/tabBoxData'

export default function BrandPageClient() {
  const params = useParams()
  const router = useRouter()
  const brandId = params?.brandId

  useEffect(() => {
    if (brandId) {
      // 첫 번째 탭으로 리다이렉트
      const firstTabRoute = tabBoxData[0]?.route || 'brand-manager'
      router.replace(`/brand/${brandId}/${firstTabRoute}`)
    }
  }, [brandId, router])

  return null
}
