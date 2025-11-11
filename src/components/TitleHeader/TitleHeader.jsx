'use client'

import { usePathname, useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Typography } from '@mui/material'
import Grid from '@mui/material/Grid2'
import Chip from '@core/components/mui/Chip'
import tabBoxData from '@brand/config/tabBoxData'
import { getBrandById } from '@data/mockBrands'

/**
 * 경로를 한글 텍스트로 변환하는 함수
 */
const getPathLabels = (pathname, params, brandName) => {
  const segments = pathname.split('/').filter(Boolean)
  const labels = []

  // 브랜드 경로인 경우
  if (segments[0] === 'brand' && params?.brandId) {
    // 브랜드 이름 사용
    if (brandName) {
      labels.push(brandName)
    } else {
      labels.push('브랜드')
    }

    // 나머지 경로 매핑
    const routeSegment = segments[2] // /brand/[brandId]/[route]
    if (routeSegment) {
      const tabItem = tabBoxData.find(tab => tab.route === routeSegment)
      if (tabItem) {
        labels.push(tabItem.label)

        // children이 있는 경우 마지막 세그먼트 확인
        if (tabItem.children && segments[3]) {
          const childItem = tabItem.children.find(child => child.value === segments[3] || child.route === segments[3])
          if (childItem) {
            labels.push(childItem.label)
          }
        }
      } else {
        // 매핑되지 않은 경로는 그대로 표시
        labels.push(routeSegment)
      }
    }
  } else {
    // 다른 경로들에 대한 기본 매핑
    const pathMap = {
      dashboard: '대시보드',
      'consultation-desk': '상담데스크',
      'consultation-analysis': '상담 분석',
      'member-management': '회원 관리',
      security: '보안 관리',
      'brand-settings': '브랜드 설정'
    }

    segments.forEach(segment => {
      if (pathMap[segment]) {
        labels.push(pathMap[segment])
      }
    })
  }

  return labels
}

const TitleHeader = ({ title, subtitle }) => {
  const pathname = usePathname()
  const params = useParams()
  const [brandName, setBrandName] = useState(null)

  // 브랜드 이름 가져오기
  useEffect(() => {
    const fetchBrandName = async () => {
      if (params?.brandId) {
        try {
          const brand = await getBrandById(params.brandId)
          if (brand) {
            setBrandName(brand.name)
          }
        } catch {
          setBrandName(null)
        }
      }
    }
    fetchBrandName()
  }, [params?.brandId])

  const pathLabels = getPathLabels(pathname, params, brandName)

  return (
    <Grid container spacing={2} alignItems='center'>
      {/* 왼쪽: title, icon, |, subtitle */}
      <Grid size={6} container spacing={2} alignItems='center'>
        <Grid size='auto'>
          <Typography variant='h5'>{title}</Typography>
        </Grid>
        <Grid size='auto' sx={{ display: 'flex', alignItems: 'center' }}>
          <i className='tabler-info-circle text-[20px] text-secondary' />
        </Grid>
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
          <Chip label='이용가이드' size='small' />
        </Grid>
      </Grid>
    </Grid>
  )
}

export default TitleHeader
