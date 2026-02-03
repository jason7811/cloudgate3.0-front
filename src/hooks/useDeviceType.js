'use client'

import { useState, useEffect } from 'react'

/**
 * User-Agent / userAgentData 기반으로 기기 종류 구분 (호버 아님)
 * - PC: Windows, Mac, Linux 등 데스크톱 OS
 * - 태블릿: iPad, Android 태블릿 등
 * - 모바일: iPhone, Android 폰 등
 *
 * @returns {{ isDesktop: boolean, isTablet: boolean, isMobile: boolean }}
 */
function getDeviceType() {
  if (typeof navigator === 'undefined') {
    return { isDesktop: true, isTablet: false, isMobile: false }
  }

  const ua = navigator.userAgent || ''
  const uaLower = ua.toLowerCase()

  // User-Agent Client Hints (Chrome 등, Safari는 제한적)
  const uaData = navigator.userAgentData

  let isMobileHint = false
  if (uaData && typeof uaData.mobile === 'boolean') {
    isMobileHint = uaData.mobile
  }

  // 태블릿: iPad, Android 태블릿(UA에 Tablet 또는 Android이면서 Mobile 없음 등)
  const isTablet =
    /ipad|tablet|playbook|silk|kfapwi|gt-p|sm-t|tab/i.test(ua) ||
    (/(android|android tablet)/i.test(uaLower) && !/mobile/i.test(uaLower))

  // 모바일(폰): iPhone, iPod, Android Mobile 등
  const isPhone =
    /iphone|ipod|android(?!.*tablet)|mobile|webos|blackberry|iemobile|opera mini/i.test(uaLower) ||
    (isMobileHint && !isTablet)

  // 데스크톱(PC): Windows, Mac, Linux (태블릿/폰 UA가 아닐 때)
  const isDesktop = !isTablet && !isPhone

  return {
    isDesktop,
    isTablet,
    isMobile: isTablet || isPhone
  }
}

/**
 * 시스템(UA)으로 PC/태블릿/모바일 구분 훅
 * - SSR 시에는 isDesktop true로 초기화, 마운트 후 UA로 갱신
 */
export function useDeviceType() {
  const [deviceType, setDeviceType] = useState(() => getDeviceType())

  useEffect(() => {
    const detected = getDeviceType()
    setDeviceType(detected)
    const label = detected.isTablet ? 'tablet' : detected.isMobile ? 'mobile' : 'desktop'
    console.log('[useDeviceType] 기기 인식:', {
      label,
      isDesktop: detected.isDesktop,
      isTablet: detected.isTablet,
      isMobile: detected.isMobile,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : ''
    })
  }, [])

  return deviceType
}

export default useDeviceType
