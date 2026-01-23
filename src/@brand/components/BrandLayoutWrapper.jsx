'use client'

// React Imports
import { useEffect, useState } from 'react'

import { useSearchParams } from 'next/navigation'

import { useSelector } from 'react-redux'

// MUI Imports
import Grid from '@mui/material/Grid2'

// Component Imports
import TabBoxWrapper from '@components/navigation/TabBox/TabBoxWrapper'
import tabBoxData from '@brand/config/tabBoxData'
import { brandFindParentTab } from '@brand/utils/brandTabUtils'

const BrandLayoutWrapper = ({ children }) => {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const [brand, setBrand] = useState(null)
  const [loading, setLoading] = useState(true)

  const brandInfos = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? [])

  useEffect(() => {
    setLoading(true)

    try {
      const found = brandInfos.find(b => b.id === Number(brandId))

      if (found) setBrand(found)
      else setBrand(null)
    } catch (err) {
      console.error('Error finding brand by id:', err)
      setBrand(null)
    } finally {
      setLoading(false)
    }
  }, [brandId, brandInfos])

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
