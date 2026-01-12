// Component Imports
import { SubMenu as HorizontalSubMenu, MenuItem as HorizontalMenuItem } from '@menu/horizontal-menu'
import { SubMenu as VerticalSubMenu, MenuItem as VerticalMenuItem, MenuSection } from '@menu/vertical-menu'
import Avatar from '@mui/material/Avatar'
import Image from 'next/image'

// Generate a menu from the menu data array
export const GenerateVerticalMenu = ({ menuData }) => {
  // Hooks
  const renderMenuItems = (data, level = 0) => {
    // Use the map method to iterate through the array of menu data
    return data.map((item, index) => {
      const menuSectionItem = item
      const subMenuItem = item
      const menuItem = item

      // Check if the current item is a section
      if (menuSectionItem.isSection) {
        const { children, isSection, ...rest } = menuSectionItem

        // If it is, return a MenuSection component and call generateMenu with the current menuSectionItem's children
        return (
          <MenuSection key={index} {...rest}>
            {children && renderMenuItems(children, level)}
          </MenuSection>
        )
      }

      // Check if the current item is a sub menu
      if (subMenuItem.children) {
        const { children, icon, ...rest } = subMenuItem
        // 아이콘이 없을 때도 공간을 유지하기 위해 빈 아이콘 요소 전달 (level에 따라 크기 설정)
        const iconSize = level === 0 ? '1.375rem' : '0.75rem'
        const Icon = icon ? (
          <i className={icon} />
        ) : (
          <i
            className=''
            style={{
              visibility: 'hidden',
              fontSize: iconSize,
              display: 'inline-block',
              width: iconSize,
              height: iconSize
            }}
          />
        )

        // If it is, return a SubMenu component and call generateMenu with the current subMenuItem's children
        return (
          <VerticalSubMenu key={index} level={level} {...rest} icon={Icon}>
            {children && renderMenuItems(children, level + 1)}
          </VerticalSubMenu>
        )
      }

      // If the current item is neither a section nor a sub menu, return a MenuItem component
      const { label, icon, brandImage, brandName, ...rest } = menuItem

      // Localize the href
      const href = rest.href
      // 브랜드 메뉴 아이템인지 확인 (href가 /brand/로 시작하는 경우)
      const isBrandMenuItem = href && href.startsWith('/brand/')

      // 아이콘 처리
      const iconSize = level === 0 ? '1.375rem' : '0.75rem'
      const iconSizePx = level === 0 ? 22 : 12 // rem을 px로 변환 (1rem = 16px 기준)
      let Icon = null

      if (icon) {
        // 일반 아이콘이 있는 경우 (상담 데스크, 워크플레이스 메뉴)
        Icon = <i className={icon} />
      } else if (isBrandMenuItem) {
        // 브랜드 메뉴 아이템인 경우: 이미지가 있으면 이미지, 없으면 첫 글자
        if (brandImage) {
          Icon = (
            <Image
              src={brandImage}
              alt={brandName || label}
              width={iconSizePx}
              height={iconSizePx}
              style={{ borderRadius: '100%', objectFit: 'cover' }}
            />
          )
        } else if (brandName || label) {
          Icon = (
            <Avatar
              sx={{
                width: iconSize,
                height: iconSize,
                fontSize: level === 0 ? '0.875rem' : '0.625rem',
                bgcolor: 'var(--mui-palette-primary-main)',
                color: 'var(--mui-palette-primary-contrastText)'
              }}
            >
              {(brandName || label).charAt(0)}
            </Avatar>
          )
        }
      } else {
        // 아이콘이 없을 때도 공간을 유지하기 위해 빈 아이콘 요소 전달
        Icon = (
          <i
            className=''
            style={{
              visibility: 'hidden',
              fontSize: iconSize,
              display: 'inline-block',
              width: iconSize,
              height: iconSize
            }}
          />
        )
      }

      return (
        <VerticalMenuItem key={index} level={level} {...rest} href={href} icon={Icon}>
          {label}
        </VerticalMenuItem>
      )
    })
  }

  return <>{renderMenuItems(menuData)}</>
}

// Generate a menu from the menu data array
export const GenerateHorizontalMenu = ({ menuData }) => {
  // Hooks
  const renderMenuItems = data => {
    // Use the map method to iterate through the array of menu data
    return data.map((item, index) => {
      const subMenuItem = item
      const menuItem = item

      // Check if the current item is a sub menu
      if (subMenuItem.children) {
        const { children, icon, ...rest } = subMenuItem
        // 아이콘이 없을 때도 공간을 유지하기 위해 빈 아이콘 요소 전달
        const Icon = icon ? <i className={icon} /> : <i className='' style={{ visibility: 'hidden' }} />

        // If it is, return a SubMenu component and call generateMenu with the current subMenuItem's children
        return (
          <HorizontalSubMenu key={index} {...rest} icon={Icon}>
            {children && renderMenuItems(children)}
          </HorizontalSubMenu>
        )
      }

      // If the current item is not a sub menu, return a MenuItem component
      const { label, icon, ...rest } = menuItem

      // Localize the href
      const href = rest.href
      // 아이콘이 없을 때도 공간을 유지하기 위해 빈 아이콘 요소 전달
      const Icon = icon ? <i className={icon} /> : <i className='' style={{ visibility: 'hidden' }} />

      return (
        <HorizontalMenuItem key={index} {...rest} href={href} icon={Icon}>
          {label}
        </HorizontalMenuItem>
      )
    })
  }

  return <>{renderMenuItems(menuData)}</>
}
