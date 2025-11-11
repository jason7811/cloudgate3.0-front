'use client'

// React Imports
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

// Data Imports
import { getBrands } from '@data/mockBrands'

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

        // 브랜드가 하나만 있으면 자동으로 리다이렉트
        if (brandList.length === 1) {
          router.replace(`/brand/${brandList[0].id}`)
          return
        }

        // 브랜드가 여러 개 있으면 첫 번째 브랜드로 리다이렉트 (또는 선택 페이지 표시)
        if (brandList.length > 0) {
          router.replace(`/brand/${brandList[0].id}`)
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

  // 브랜드가 없을 경우 (리다이렉트 전 표시될 수 있는 경우)
  if (brands.length === 0) {
    return (
      <div>
        <h1>브랜드가 없습니다</h1>
        <p>브랜드를 생성해주세요.</p>
      </div>
    )
  }

  // 리다이렉트 중이므로 보통 이 부분은 표시되지 않음
  return (
    <div>
      <h1>브랜드 선택</h1>
      <ul>
        {brands.map(brand => (
          <li key={brand.id}>
            <a href={`/brand/${brand.id}`}>{brand.name}</a>
          </li>
        ))}
      </ul>
    </div>
  )
}
