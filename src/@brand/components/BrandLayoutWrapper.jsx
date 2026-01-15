'use client'

// React Imports
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

// MUI Imports
import Grid from '@mui/material/Grid2'

// Data Imports
import { getBrandById } from '@data/mockBrands'

// Component Imports
import TabBoxWrapper from '@components/navigation/TabBox/TabBoxWrapper'
import tabBoxData from '@brand/config/tabBoxData'
import { brandFindParentTab } from '@brand/utils/brandTabUtils'

const BrandLayoutWrapper = ({ children }) => {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const [brand, setBrand] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBrand = async () => {
      try {
        const brandData = await getBrandById(brandId)
        if (brandData) {
          setBrand(brandData)
        } else {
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
    <Grid container spacing={6}>
      <Grid size={12}>
        <TabBoxWrapper tabData={tabBoxData} basePath='/brand' paramKey='brandId' findParentTab={brandFindParentTab} />
      </Grid>
      <Grid size={{ xs: 12 }}>{children}</Grid>
    </Grid>
  )
}

export default BrandLayoutWrapper
