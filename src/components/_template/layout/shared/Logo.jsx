'use client'

// React Imports
import { useEffect, useRef } from 'react'

// Third-party Imports
import styled from '@emotion/styled'

// Component Imports
import CloudgateLogo from '@/components/utils/Logo/CloudgateLogo'

// Hook Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'
import { useSettings } from '@core/hooks/useSettings'

const LogoWrapper = styled.div`
  display: flex;
  align-items: center;
  transition: ${({ transitionDuration }) => `opacity ${transitionDuration}ms ease-in-out`};

  .logo-text {
    opacity: ${({ isHovered, isCollapsed, isBreakpointReached }) =>
      !isBreakpointReached && isCollapsed && !isHovered ? 0 : 1};
    transition: ${({ transitionDuration }) => `opacity ${transitionDuration}ms ease-in-out`};
  }
`

const Logo = ({ color }) => {
  // Hooks
  const { isHovered, isCollapsed, transitionDuration, isBreakpointReached } = useVerticalNav()
  const { settings } = useSettings()

  // Vars
  const { layout } = settings

  return (
    <LogoWrapper
      isHovered={isHovered}
      isCollapsed={isCollapsed}
      transitionDuration={transitionDuration}
      isBreakpointReached={isBreakpointReached}
    >
      <CloudgateLogo height={24} />
    </LogoWrapper>
  )
}

export default Logo
