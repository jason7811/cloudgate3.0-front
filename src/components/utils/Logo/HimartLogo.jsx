'use client'
import React from 'react'

import Image from 'next/image'

/**
 * HimartLogo — 하이마트 심볼 + 로고를 나란히 배치하는 컴포넌트
 *
 * ✅ 사용법:
 *   <HimartLogo width={160} />
 *   <HimartLogo height={24} />
 *   <HimartLogo height={'24px'} />
 *
 * width 또는 height 둘 중 하나만 지정하면 비율에 맞게 자동 조정됩니다.
 * - number → px, string → 그대로 ('24px'/'2rem'/'100%')
 * - height 지정 시: 심볼 높이 = 지정값, 로고 높이 = 원본 비율 유지 (24:14)
 */
export default function HimartLogo({ width, height, gap = 8, className = '' }) {
  const hasHeight = height !== undefined && height !== null
  const hasWidth = width !== undefined && width !== null

  // 원본 크기: 심볼 24x24, 로고 91x14
  const SYMBOL_ORIGINAL_HEIGHT = 24
  const LOGO_ORIGINAL_HEIGHT = 14
  const SYMBOL_ORIGINAL_WIDTH = 24
  const LOGO_ORIGINAL_WIDTH = 91

  // height 모드: 심볼 높이를 기준으로 로고 높이 계산 (24:14 비율)
  let symbolHeight, logoHeight, symbolWidth, logoWidth

  if (hasHeight) {
    const heightValue = typeof height === 'number' ? height : parseFloat(height)

    symbolHeight = typeof height === 'number' ? `${height}px` : height
    logoHeight = `${(heightValue * LOGO_ORIGINAL_HEIGHT) / SYMBOL_ORIGINAL_HEIGHT}px`
    symbolWidth = 'auto'
    logoWidth = 'auto'
  } else if (hasWidth) {
    const widthValue = typeof width === 'number' ? width : parseFloat(width)

    // width 모드: 전체 너비에서 심볼과 로고의 원본 비율로 분배
    const totalOriginalWidth = SYMBOL_ORIGINAL_WIDTH + LOGO_ORIGINAL_WIDTH

    symbolWidth = `${(widthValue * SYMBOL_ORIGINAL_WIDTH) / totalOriginalWidth}px`
    logoWidth = `${(widthValue * LOGO_ORIGINAL_WIDTH) / totalOriginalWidth}px`
    symbolHeight = 'auto'
    logoHeight = 'auto'
  } else {
    symbolHeight = 'auto'
    logoHeight = 'auto'
    symbolWidth = 'auto'
    logoWidth = 'auto'
  }

  const containerStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: `${gap}px`,
    width: hasWidth ? (typeof width === 'number' ? `${width}px` : width) : 'auto',
    height: hasHeight ? (typeof height === 'number' ? `${height}px` : height) : 'auto'
  }

  return (
    <div className={className} style={containerStyle}>
      {/* 하이마트 심볼 */}
      <Image
        src='/images/symbol/himart_symbol.svg'
        alt='Himart Symbol'
        style={{
          height: symbolHeight,
          width: symbolWidth,
          display: 'block'
        }}
        width={24}
        height={24}
        priority
      />

      {/* 하이마트 로고 */}
      <Image
        src='/images/logos/himart_logo.svg'
        alt='Himart Logo'
        style={{
          height: logoHeight,
          width: logoWidth,
          display: 'block'
        }}
        width={91}
        height={14}
        priority
      />
    </div>
  )
}
