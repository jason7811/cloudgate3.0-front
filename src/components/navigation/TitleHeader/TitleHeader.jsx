'use client'

import { Suspense } from 'react'
import { usePathname, useSearchParams, useRouter } from 'next/navigation'
import { Typography, IconButton } from '@mui/material'
import Grid from '@mui/material/Grid2'
import Chip from '@core/components/mui/Chip'
import InfoTooltip from '@components/display/InfoTooltip/InfoTooltip'

// 브랜드 관련 (선택적 import)
import { useBrandName } from '@components/navigation/TitleHeader/hooks/useBrandName'
import { getBrandPathLabels } from '@components/navigation/TitleHeader/utils/getBrandPathLabels'
import { getPathLabels } from '@components/navigation/TitleHeader/utils/getPathLabels'

// 브랜드 탭 데이터는 동적으로 import
import tabBoxData from '@brand/config/tabBoxData'

// ** 화면 상단 오른쪽에 들어갈 현재 경로 헤더 컴포넌트 **
const TitleHeaderContent = ({ title, subtitle, tooltipContent, additionalData }) => {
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
      <Grid size={6} container spacing={2} alignItems='center'>
        <IconButton
          onClick={handleBackClick}
          sx={{
            padding: 0,
            minWidth: 'auto',
            width: 'auto',
            height: 'auto',
            '&:hover': {
              backgroundColor: 'transparent'
            }
          }}
        >
          <i
            className='tabler-chevron-left text-[20px] text-[var(--mui-palette-text-primary)]'
            style={{ cursor: 'pointer' }}
          />
        </IconButton>
        <Grid size='auto'>
          <Typography variant='h5'>{title}</Typography>
        </Grid>
        {tooltipContent && (
          <Grid size='auto' sx={{ display: 'flex', alignItems: 'center' }}>
            <InfoTooltip content={tooltipContent} />
          </Grid>
        )}
        <Grid size='auto'>
          <Typography variant='body2' color='text.secondary'>
            |
          </Typography>
        </Grid>
        {subtitle && (
          <Grid size='auto'>
            <Typography variant='body2' color='text.secondary'>
              {subtitle}
            </Typography>
          </Grid>
        )}
      </Grid>

      {/* 오른쪽: 경로 breadcrumb + 이용가이드 chip */}
      <Grid size={6} container spacing={2} alignItems='center' justifyContent='flex-end'>
        {pathLabels.length > 0 && (
          <Grid size='auto' container spacing={1} alignItems='center'>
            {pathLabels.map((label, index) => (
              <Grid key={index} size='auto' container spacing={1} alignItems='center'>
                <Typography
                  variant='body2'
                  color={index === pathLabels.length - 1 ? 'primary.main' : 'text.secondary'}
                  sx={{ fontWeight: index === pathLabels.length - 1 ? 600 : 400 }}
                >
                  {label}
                </Typography>
                {index < pathLabels.length - 1 && (
                  <Typography variant='body2' color='text.secondary'>
                    /
                  </Typography>
                )}
              </Grid>
            ))}
          </Grid>
        )}
        <Grid size='auto'>
          <Chip label='이용가이드' variant='outlined' />
        </Grid>
      </Grid>
    </Grid>
  )
}

const TitleHeader = props => {
  return (
    <Suspense fallback={<div />}>
      <TitleHeaderContent {...props} />
    </Suspense>
  )
}

export default TitleHeader
