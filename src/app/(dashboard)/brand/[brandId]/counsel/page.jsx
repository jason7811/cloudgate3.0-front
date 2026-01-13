import React from 'react'
import { getBrands } from '@/data/mockBrands'

// Static export를 위한 generateStaticParams
export async function generateStaticParams() {
  const brands = await getBrands()
  return brands.map(brand => ({
    brandId: brand.id
  }))
}

export default function CounselPage() {
  return <div>상담 관리 페이지</div>
}
