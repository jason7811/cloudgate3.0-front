'use client'

// React Imports
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

// Data Imports
import { getBrandById } from '@data/mockBrands'
import TabBox from '@/components/TabBox/TabBox'
import tabBoxData from './_components/util'

export default function BrandPage() {
  // brandId 읽어오기
  const params = useParams()
  const brandId = params?.brandId
  const [brand, setBrand] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tabBoxValue, setTabBoxValue] = useState('brand manage')

  const handleTabBoxCallback = event => {
    setTabBoxValue(event.data)
    console.log('TabBox changed:', event)
  }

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

  // 로딩 중 or 브랜드 데이터가 없는 경우
  if (loading || !brand) {
    return (
      <div>
        <p>로딩 중...</p>
      </div>
    )
  }

  return (
    <>
      <TabBox tabList={tabBoxData} callbackEvent={handleTabBoxCallback} />
    </>
  )
}
