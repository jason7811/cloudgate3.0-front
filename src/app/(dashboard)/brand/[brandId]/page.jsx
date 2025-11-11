'use client'

// React Imports
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

// Data Imports
import { getBrandById } from '@data/mockBrands'

export default function BrandPage() {
  // Hooks
  const params = useParams()
  const brandId = params?.brandId
  const [brand, setBrand] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBrand = async () => {
      try {
        const brandData = await getBrandById(brandId)
        if (brandData) {
          setBrand(brandData)
        } else {
          // 브랜드를 찾을 수 없는 경우
          console.error(`브랜드를 찾을 수 없습니다: ${brandId}`)
        }
      } catch (error) {
        console.error('브랜드 정보를 가져오는 중 오류 발생:', error)
      } finally {
        setLoading(false)
      }
    }

    if (brandId) {
      fetchBrand()
    }
  }, [brandId])

  if (loading || !brand) {
    return (
      <div>
        <p>로딩 중...</p>
      </div>
    )
  }

  return (
    <div>
      <h1>{brand.name}</h1>
      <p>{brand.description}</p>
      <p>상세 기능 명세에 따라 구현 예정입니다.</p>
      {/* TODO: 브랜드별 콘텐츠 구현 */}
    </div>
  )
}
