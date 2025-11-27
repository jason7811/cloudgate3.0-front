'use client'

// React Imports
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

// Config Imports
import themeConfig from '@configs/themeConfig'

// Data Imports
import { getBrands } from '@data/mockBrands'
import tabBoxData from '@brand/config/tabBoxData'

export default function BrandIndexPage() {
  // Hooks
  const router = useRouter()
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const brandList = await getBrands()
        setBrands(brandList)

        // 브랜드가 있으면 첫 번째 브랜드의 첫 번째 탭으로 바로 리다이렉트
        if (brandList.length > 0) {
          const firstBrandId = brandList[0].id
          const firstTabRoute = tabBoxData[0]?.route || 'brand-manager'
          router.replace(`/brand/${firstBrandId}/${firstTabRoute}`)
          return
        }
      } catch (error) {
        console.error('브랜드 목록을 가져오는 중 오류 발생:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchBrands()
  }, [router])

  if (loading) {
    return (
      <div>
        <p>로딩 중...</p>
      </div>
    )
  }

  // 브랜드가 없을 경우
  if (brands.length === 0) {
    return (
      <div>
        <h1>{themeConfig.brandLabel}이 없습니다</h1>
        <p>{themeConfig.brandLabel}을 생성해주세요.</p>
      </div>
    )
  }
  return null
}
