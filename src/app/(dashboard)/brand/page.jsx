'use client'

import { Suspense, useEffect } from 'react'

import { useSearchParams, useRouter } from 'next/navigation'

import tabBoxData from '@brand/config/tabBoxData'

// 보여지지 않는 페이지 (리다이렉트 처리)
function BrandPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const brandId = searchParams.get('brandId')

  useEffect(() => {
    if (brandId) {
      // 첫 번째 탭으로 리다이렉트
      const firstTabRoute = tabBoxData[0]?.route || 'brand-manager'

      router.replace(`/brand/${firstTabRoute}?brandId=${brandId}&tab=default+setting`)
    }
  }, [brandId, router])

  return null
}

export default function BrandPage() {
  return (
    <Suspense fallback={<div>로딩 중...</div>}>
      <BrandPageContent />
    </Suspense>
  )
}
