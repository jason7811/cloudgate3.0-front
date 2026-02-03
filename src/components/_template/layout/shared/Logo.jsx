'use client'

// Third-party Imports
import styled from '@emotion/styled'

// Component Imports
import CloudgateLogo from '@/components/utils/Logo/CloudgateLogo'

// Hook Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'

const LogoWrapper = styled.div`
  display: flex;
  align-items: center;
`

const Logo = ({ color }) => {
  const { isHovered, isCollapsed, transitionDuration, isBreakpointReached } = useVerticalNav()

  // 상태값으로 워드마크 표시 여부: 접힘+호버아님+데스크톱 → 심볼만, 그 외 심볼+워드마크
  const showWordmark = isBreakpointReached || !isCollapsed || isHovered

  return (
    <LogoWrapper>
      <CloudgateLogo height={24} showWordmark={showWordmark} transitionDuration={transitionDuration} />
    </LogoWrapper>
  )
}

export default Logo
