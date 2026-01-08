// Component Imports
import { SubMenu as HorizontalSubMenu, MenuItem as HorizontalMenuItem } from '@menu/horizontal-menu'
import { SubMenu as VerticalSubMenu, MenuItem as VerticalMenuItem, MenuSection } from '@menu/vertical-menu'
import CustomChip from '@core/components/mui/Chip'
import CustomTextField from '@core/components/mui/TextField'

// Config Imports
import themeConfig from '@configs/themeConfig'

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

        // 브랜드 섹션인지 확인 (label이 themeConfig.brandLabel과 일치하는 경우)
        const isBrandSection = rest.label === themeConfig.brandLabel

        // If it is, return a MenuSection component and call generateMenu with the current menuSectionItem's children
        return (
          <MenuSection key={index} {...rest}>
            {/* 브랜드 섹션인 경우 검색 필드 추가 */}
            {isBrandSection && (
              <CustomTextField fullWidth size='small' placeholder={`${themeConfig.brandLabel} 검색...`} />
            )}
            {children && renderMenuItems(children, level)}
          </MenuSection>
        )
      }

      // Check if the current item is a sub menu
      if (subMenuItem.children) {
        const { children, icon, prefix, suffix, ...rest } = subMenuItem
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
        const subMenuPrefix = prefix && prefix.label ? <CustomChip size='small' round='true' {...prefix} /> : prefix
        const subMenuSuffix = suffix && suffix.label ? <CustomChip size='small' round='true' {...suffix} /> : suffix

        // If it is, return a SubMenu component and call generateMenu with the current subMenuItem's children
        return (
          <VerticalSubMenu
            key={index}
            prefix={subMenuPrefix}
            suffix={subMenuSuffix}
            level={level}
            {...rest}
            icon={Icon}
          >
            {children && renderMenuItems(children, level + 1)}
          </VerticalSubMenu>
        )
      }

      // If the current item is neither a section nor a sub menu, return a MenuItem component
      const { label, icon, prefix, suffix, ...rest } = menuItem

      // Localize the href
      const href = rest.href
      // 브랜드 메뉴 아이템인지 확인 (href가 /brand/로 시작하는 경우)
      const isBrandMenuItem = href && href.startsWith('/brand/')

      // 아이콘이 없을 때도 공간을 유지하기 위해 빈 아이콘 요소 전달 (level에 따라 크기 설정)
      // 단, 브랜드 메뉴 아이템의 경우 공간을 유지하지 않음
      const iconSize = level === 0 ? '1.375rem' : '0.75rem'
      const Icon = icon ? (
        <i className={icon} />
      ) : isBrandMenuItem ? null : ( // 브랜드 메뉴는 아이콘 공간 없음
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
      const menuItemPrefix = prefix && prefix.label ? <CustomChip size='small' round='true' {...prefix} /> : prefix
      const menuItemSuffix = suffix && suffix.label ? <CustomChip size='small' round='true' {...suffix} /> : suffix

      return (
        <VerticalMenuItem
          key={index}
          prefix={menuItemPrefix}
          suffix={menuItemSuffix}
          level={level}
          {...rest}
          href={href}
          icon={Icon}
        >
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
        const { children, icon, prefix, suffix, ...rest } = subMenuItem
        // 아이콘이 없을 때도 공간을 유지하기 위해 빈 아이콘 요소 전달
        const Icon = icon ? <i className={icon} /> : <i className='' style={{ visibility: 'hidden' }} />
        const subMenuPrefix = prefix && prefix.label ? <CustomChip size='small' round='true' {...prefix} /> : prefix
        const subMenuSuffix = suffix && suffix.label ? <CustomChip size='small' round='true' {...suffix} /> : suffix

        // If it is, return a SubMenu component and call generateMenu with the current subMenuItem's children
        return (
          <HorizontalSubMenu key={index} prefix={subMenuPrefix} suffix={subMenuSuffix} {...rest} icon={Icon}>
            {children && renderMenuItems(children)}
          </HorizontalSubMenu>
        )
      }

      // If the current item is not a sub menu, return a MenuItem component
      const { label, icon, prefix, suffix, ...rest } = menuItem

      // Localize the href
      const href = rest.href
      // 아이콘이 없을 때도 공간을 유지하기 위해 빈 아이콘 요소 전달
      const Icon = icon ? <i className={icon} /> : <i className='' style={{ visibility: 'hidden' }} />
      const menuItemPrefix = prefix && prefix.label ? <CustomChip size='small' round='true' {...prefix} /> : prefix
      const menuItemSuffix = suffix && suffix.label ? <CustomChip size='small' round='true' {...suffix} /> : suffix

      return (
        <HorizontalMenuItem
          key={index}
          prefix={menuItemPrefix}
          suffix={menuItemSuffix}
          {...rest}
          href={href}
          icon={Icon}
        >
          {label}
        </HorizontalMenuItem>
      )
    })
  }

  return <>{renderMenuItems(menuData)}</>
}
