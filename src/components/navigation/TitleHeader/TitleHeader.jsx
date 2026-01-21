'use client'

import { Suspense } from 'react'

import { usePathname, useSearchParams, useRouter } from 'next/navigation'

import Grid from '@mui/material/Grid2'

// 브랜드 관련 (선택적 import)
import { useBrandName } from '@components/navigation/TitleHeader/hooks/useBrandName'
import { getBrandPathLabels } from '@components/navigation/TitleHeader/utils/getBrandPathLabels'
import { getPathLabels } from '@components/navigation/TitleHeader/utils/getPathLabels'

// 브랜드 탭 데이터는 동적으로 import
import tabBoxData from '@brand/config/tabBoxData'

// UI 컴포넌트
import TitleSection from './ui/TitleSection'
import BreadCrumbSection from './ui/BreadCrumbSection'

/**
 * TitleHeaderContent 컴포넌트
 * 화면 상단에 표시되는 제목과 breadcrumb을 포함한 헤더 컴포넌트
 */
const TitleHeaderContent = ({
  title,
  subtitle,
  tooltipContent,
  additionalData,
  onBackClick,
  showBackButton = true,
  showGuideChip = true,
  guideChipLabel = '이용가이드'
}) => {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()

  // 쿼리 파라미터에서 탭 값 추출
  const tabParam = searchParams.get('tab')
  const brandId = searchParams.get('brandId')

  // 브랜드 이름 가져오기 (브랜드 경로인 경우에만)
  const brandName = useBrandName(brandId)

  // 브랜드 설정 (브랜드 경로인 경우에만 사용)
  const brandConfig = brandId
    ? {
        brandName,
        tabBoxData,
        additionalData
      }
    : null

  // 경로 라벨 가져오기
  const pathLabels = getPathLabels(pathname, { brandId }, tabParam, getBrandPathLabels, brandConfig)

  // 뒤로가기 핸들러
  const handleBackClick = () => {
    if (onBackClick) {
      onBackClick()

      return
    }

    const segments = pathname.split('/').filter(Boolean)
    const assistantId = searchParams.get('assistantId')

    // 뎁스 4: /brand/ai-service/edit?brandId=n&assistantId=n&tab=ai%20faq
    if (segments[0] === 'brand' && segments[1] === 'ai-service' && segments[2] === 'edit' && assistantId) {
      // 뎁스 3로 이동: /brand/ai-service?brandId=n&tab=ai faq
      router.push(`/brand/ai-service?brandId=${brandId}&tab=ai faq`)
    }

    // 다른 경우는 브라우저 뒤로가기
    else {
      router.back()
    }
  }

  return (
    <Grid container spacing={2} alignItems='center'>
      {/* 왼쪽: title, icon, |, subtitle */}
      <Grid size={6}>
        <TitleSection
          title={title}
          subtitle={subtitle}
          tooltipContent={tooltipContent}
          onBackClick={handleBackClick}
          showBackButton={showBackButton}
        />
      </Grid>

      {/* 오른쪽: 경로 breadcrumb + 이용가이드 chip */}
      <Grid size={6}>
        <BreadCrumbSection pathLabels={pathLabels} showGuideChip={showGuideChip} guideChipLabel={guideChipLabel} />
      </Grid>
    </Grid>
  )
}

/**
 * TitleHeader 컴포넌트
 * Suspense로 감싼 TitleHeaderContent
 */
const TitleHeader = props => {
  return (
    <Suspense fallback={<div />}>
      <TitleHeaderContent {...props} />
    </Suspense>
  )
}

export default TitleHeader

// 각 컴포넌트를 독립적으로 사용할 수 있도록 export
export { default as TitleSection } from './ui/TitleSection'
export { default as BreadCrumbSection } from './ui/BreadCrumbSection'
