'use client'

import { useState, useEffect } from 'react'
import { getBrandById } from '@data/mockBrands'

/**
 * 브랜드 이름을 가져오는 커스텀 훅
 * @param {string} brandId - 브랜드 ID
 * @returns {string|null} 브랜드 이름
 */
export const useBrandName = brandId => {
  const [brandName, setBrandName] = useState(null)

  useEffect(() => {
    const fetchBrandName = async () => {
      if (brandId) {
        try {
          const brand = await getBrandById(brandId)
          if (brand) {
            setBrandName(brand.name)
          }
        } catch {
          setBrandName(null)
        }
      }
    }
    fetchBrandName()
  }, [brandId])

  return brandName
}
