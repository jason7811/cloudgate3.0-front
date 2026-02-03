'use client'
import React from 'react'

import Image from 'next/image'
import { useColorScheme } from '@mui/material/styles'

/**
 * CloudgateLogo — 심볼+로고 나란히
 * - height 또는 width 중 하나만 넘기면 비율 유지 자동
 * - width 모드에서는 심볼:로고 = 24:96 로 가로폭 분할
 * - height 지정 시: 심볼 높이 = 지정값, 로고 높이 = 원본 비율 유지
 * - showWordmark: 상태값(isCollapsed, isHovered)으로 제어, false면 워드마크만 숨김
 * - 라이트 모드: cloudgate_logo.svg(96x18), 다크 모드: cloudgate_logo_w.svg(86x16)
 */
export default function CloudgateLogo({
  width,
  height,
  gap = 8,
  className = '',
  leftWeight = 24,
  rightWeight = 96,
  showWordmark = true,
  transitionDuration = 200,
  style
}) {
  const { mode: muiMode, systemMode } = useColorScheme()
  const resolvedMode = muiMode === 'system' ? systemMode : muiMode
  const isDark = resolvedMode === 'dark'

  const hasHeight = height !== undefined && height !== null
  const hasWidth = width !== undefined && width !== null
  const useHeightMode = hasHeight // height 우선

  // 원본 크기: 심볼 24x24, 라이트 로고 96x18, 다크 로고 86x16
  const SYMBOL_ORIGINAL_HEIGHT = 24
  const LOGO_ORIGINAL_HEIGHT = isDark ? 16 : 18
  const wordmarkSrc = isDark ? '/images/logos/cloudgate_logo_w.svg' : '/images/logos/cloudgate_logo.svg'
  const wordmarkWidth = isDark ? 86 : 96
  const wordmarkHeight = isDark ? 16 : 18

  const containerStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: `${gap}px`,
    ...(useHeightMode
      ? { height: typeof height === 'number' ? `${height}px` : height }
      : hasWidth
        ? { width: typeof width === 'number' ? `${width}px` : width }
        : { height: '24px' }), // 심볼 원본 높이 기본값
    ...style
  }

  const total = Math.max(0.0001, leftWeight + rightWeight)
  const leftPercent = `${(leftWeight / total) * 100}%`
  const rightPercent = `${(rightWeight / total) * 100}%`

  // width 모드: 각 래퍼에 비율 폭 할당 → 내부 이미지는 폭 100% / 높이 auto
  // height 모드: 래퍼 폭 자동, 심볼 높이를 기준으로 로고 높이 계산
  const leftWrapperStyle = useHeightMode ? undefined : hasWidth ? { width: leftPercent } : undefined

  const rightWrapperStyle = useHeightMode ? undefined : hasWidth ? { width: rightPercent } : undefined

  // height 모드: 심볼 높이를 기준으로 로고 높이 계산 (24:18 비율)
  let symbolImgStyle, logoImgStyle

  if (useHeightMode) {
    const heightValue = typeof height === 'number' ? height : parseFloat(height)
    const logoHeight = (heightValue * LOGO_ORIGINAL_HEIGHT) / SYMBOL_ORIGINAL_HEIGHT

    symbolImgStyle = { height: '100%', width: 'auto', display: 'block' }
    logoImgStyle = { height: `${logoHeight}px`, width: 'auto', display: 'block' }
  } else if (hasWidth) {
    symbolImgStyle = { width: '100%', height: 'auto', display: 'block' }
    logoImgStyle = { width: '100%', height: 'auto', display: 'block' }
  } else {
    symbolImgStyle = { height: '100%', width: 'auto', display: 'block' }
    logoImgStyle = { height: '100%', width: 'auto', display: 'block' }
  }

  // 상태값(showWordmark)으로 워드마크 표시/숨김
  const wordmarkWrapperStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    maxWidth: showWordmark ? 120 : 0,
    opacity: showWordmark ? 1 : 0,
    overflow: 'hidden',
    transition: `max-width ${transitionDuration}ms ease-in-out, opacity ${transitionDuration}ms ease-in-out`
  }

  return (
    <div className={className} style={containerStyle}>
      <Image
        src='/images/symbol/cloㄹudgate_symbol.svg'
        alt='Cloudgate Symbol'
        width={24}
        height={24}
        priority
        style={symbolImgStyle}
      />
      <span style={wordmarkWrapperStyle}>
        <Image
          src={wordmarkSrc}
          alt='Cloudgate Wordmark'
          width={wordmarkWidth}
          height={wordmarkHeight}
          priority
          style={logoImgStyle}
        />
      </span>
    </div>
  )
}
