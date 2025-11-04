'use client'

// React Imports
import { forwardRef, useEffect, useState } from 'react'

// Next Imports
import { usePathname } from 'next/navigation'

// Third-party Imports
import classnames from 'classnames'
import { useUpdateEffect } from 'react-use'

// MUI Imports
import Tooltip from '@mui/material/Tooltip'

// Component Imports
import MenuButton from './MenuButton'

// Hook Imports
import useVerticalNav from '../../hooks/useVerticalNav'
import useVerticalMenu from '../../hooks/useVerticalMenu'

// Util Imports
import { renderMenuIcon } from '../../utils/menuUtils'
import { menuClasses } from '../../utils/menuClasses'

// Styled Component Imports
import StyledMenuLabel from '../../styles/StyledMenuLabel'
import StyledMenuPrefix from '../../styles/StyledMenuPrefix'
import StyledMenuSuffix from '../../styles/StyledMenuSuffix'
import StyledVerticalMenuItem from '../../styles/vertical/StyledVerticalMenuItem'

const MenuItem = (props, ref) => {
  // Props
  const {
    children,
    icon,
    className,
    prefix,
    suffix,
    level = 0,
    disabled = false,
    exactMatch = true,
    activeUrl,
    component,
    onActiveChange,
    rootStyles,
    ...rest
  } = props

  // States
  const [active, setActive] = useState(false)

  // Hooks
  const pathname = usePathname()
  const { menuItemStyles, renderExpandedMenuItemIcon, textTruncate } = useVerticalMenu()

  const { isCollapsed, isHovered, isPopoutWhenCollapsed, toggleVerticalNav, isToggled, isBreakpointReached } =
    useVerticalNav()

  // 축소 전용 페이지 확인 (Navigation.jsx와 동일한 로직)
  const collapsedOnlyPages = ['/consultation-desk']
  const isCollapsedOnlyPage = collapsedOnlyPages.some(page => pathname?.startsWith(page))

  // Get the styles for the specified element.
  const getMenuItemStyles = element => {
    // If the menuItemStyles prop is provided, get the styles for the specified element.
    if (menuItemStyles) {
      // Define the parameters that are passed to the style functions.
      const params = { level, disabled, active, isSubmenu: false }

      // Get the style function for the specified element.
      const styleFunction = menuItemStyles[element]

      if (styleFunction) {
        // If the style function is a function, call it and return the result.
        // Otherwise, return the style function itself.
        return typeof styleFunction === 'function' ? styleFunction(params) : styleFunction
      }
    }
  }

  // Handle the click event.
  const handleClick = () => {
    if (isToggled) {
      toggleVerticalNav()
    }
  }

  // Change active state when the url changes
  useEffect(() => {
    const href = rest.href || (component && typeof component !== 'string' && component.props.href)

    if (href) {
      // Check if the current url matches any of the children urls
      if (exactMatch ? pathname === href : activeUrl && pathname.includes(activeUrl)) {
        setActive(true)
      } else {
        setActive(false)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  // Call the onActiveChange callback when the active state changes.
  useUpdateEffect(() => {
    onActiveChange?.(active)
  }, [active])

  // 축소 전용 페이지이고 축소 상태일 때 Tooltip으로 label 표시
  const shouldShowTooltip = isCollapsedOnlyPage && isCollapsed && !isHovered && level === 0

  const menuButton = (
    <MenuButton
      className={classnames(menuClasses.button, { [menuClasses.active]: active })}
      component={component}
      tabIndex={disabled ? -1 : 0}
      {...rest}
      onClick={e => {
        handleClick()
        rest.onClick && rest.onClick(e)
      }}
    >
      {/* Menu Item Icon */}
      {renderMenuIcon({
        icon,
        level,
        active,
        disabled,
        renderExpandedMenuItemIcon,
        styles: getMenuItemStyles('icon'),
        isBreakpointReached
      })}

      {/* Menu Item Prefix */}
      {prefix && (
        <StyledMenuPrefix
          isHovered={isHovered}
          isCollapsed={isCollapsed}
          firstLevel={level === 0}
          className={menuClasses.prefix}
          rootStyles={getMenuItemStyles('prefix')}
        >
          {prefix}
        </StyledMenuPrefix>
      )}

      {/* Menu Item Label */}
      <StyledMenuLabel
        className={menuClasses.label}
        rootStyles={getMenuItemStyles('label')}
        textTruncate={textTruncate}
      >
        {children}
      </StyledMenuLabel>

      {/* Menu Item Suffix */}
      {suffix && (
        <StyledMenuSuffix
          isHovered={isHovered}
          isCollapsed={isCollapsed}
          firstLevel={level === 0}
          className={menuClasses.suffix}
          rootStyles={getMenuItemStyles('suffix')}
        >
          {suffix}
        </StyledMenuSuffix>
      )}
    </MenuButton>
  )

  return (
    <StyledVerticalMenuItem
      ref={ref}
      className={classnames(
        menuClasses.menuItemRoot,
        { [menuClasses.disabled]: disabled },
        { [menuClasses.active]: active },
        className
      )}
      level={level}
      isCollapsed={isCollapsed}
      isPopoutWhenCollapsed={isPopoutWhenCollapsed}
      disabled={disabled}
      buttonStyles={getMenuItemStyles('button')}
      menuItemStyles={getMenuItemStyles('root')}
      rootStyles={rootStyles}
    >
      {shouldShowTooltip ? (
        <Tooltip title={children} placement='right' arrow>
          {menuButton}
        </Tooltip>
      ) : (
        menuButton
      )}
    </StyledVerticalMenuItem>
  )
}

export default forwardRef(MenuItem)
