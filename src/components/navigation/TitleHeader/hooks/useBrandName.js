'use client'

import { useState, useEffect } from 'react'

import { useSelector } from 'react-redux'

/**
 * 브랜드 이름을 가져오는 커스텀 훅
 * @param {string} brandId - 브랜드 ID
 * @returns {string|null} 브랜드 이름
 */
export const useBrandName = brandId => {
  const [brandName, setBrandName] = useState(null)
  const brandInfos = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? [])

  useEffect(() => {
    if (!brandId) {
      setBrandName(null)

      return
    }

    console.log('useBrandName: brandId ->', brandId)

    try {
      const found = brandInfos.find(b => b.id === brandId)

      console.log('useBrandName: found brand ->', found)
      setBrandName(found ? found.name : null)
    } catch (err) {
      console.error('useBrandName error:', err)
      setBrandName(null)
    }
  }, [brandId, brandInfos])

  return brandName
}
