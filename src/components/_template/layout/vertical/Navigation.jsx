'use client'

// React Imports
import { useEffect, useRef } from 'react'

// Next Imports
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { useDispatch, useSelector } from 'react-redux'

// MUI Imports
import { styled, useColorScheme, useTheme } from '@mui/material/styles'

// Component Imports
import VerticalNav, { NavHeader, NavCollapseIcons } from '@menu/vertical-menu'
import VerticalMenu from './VerticalMenu'
import Logo from '@/components/_template/layout/shared/Logo'

// Hook Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'
import { useSettings } from '@core/hooks/useSettings'
import { useDeviceType } from '@/hooks/useDeviceType'

// Style Imports
import navigationCustomStyles from '@core/styles/vertical/navigationCustomStyles'
import CustomTextField from '@/@core/components/mui/TextField'
import CustomAutocomplete from '@core/components/mui/Autocomplete'

// Data Imports
import { setAgentAuthority, setUserDetails } from '@/store/workplaceSlice'
import api from '@/api'
import secureLocalStorage from 'react-secure-storage'

// menus API 동시 호출 방지 (Strict Mode 등으로 effect 2회 실행 시 1회만 요청)
let menusFetchInProgress = false

const StyledBoxForShadow = styled('div')(({ theme }) => ({
  top: 60,
  left: -8,
  zIndex: 2,
  opacity: 0,
  position: 'absolute',
  pointerEvents: 'none',
  width: 'calc(100% + 15px)',
  height: theme.mixins.toolbar.minHeight,
  transition: 'opacity .15s ease-in-out',
  background: `linear-gradient(var(--mui-palette-background-paper) ${theme.direction === 'rtl' ? '95%' : '5%'}, rgb(var(--mui-palette-background-paperChannel) / 0.85) 30%, rgb(var(--mui-palette-background-paperChannel) / 0.5) 65%, rgb(var(--mui-palette-background-paperChannel) / 0.3) 75%, transparent)`,
  '&.scrolled': {
    opacity: 1
  }
}))

const StyledSelectWrapper = styled('div')({
  '& .MuiSelect-icon': {
    display: 'none'
  },
  '& .MuiSelect-iconOpen': {
    display: 'none'
  },
  '& i[class*="tabler-chevron"]': {
    display: 'none !important'
  },
  '& .MuiAutocomplete-endAdornment': {
    display: 'none'
  }
})

const Navigation = props => {
  // Props
  const { mode } = props

  // Hooks
  const router = useRouter()
  const verticalNavOptions = useVerticalNav()
  const { updateSettings, settings } = useSettings()
  const { mode: muiMode, systemMode: muiSystemMode } = useColorScheme()
  const theme = useTheme()

  const dispatch = useDispatch()
  const brandInfosFromStore = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? null)

  const { isMobile, isTablet } = useDeviceType()

  // Refs
  const shadowRef = useRef(null)

  // Vars
  const { isCollapsed, isHovered, collapseVerticalNav, isBreakpointReached } = verticalNavOptions
  // 시스템(UA)으로 태블릿/모바일 구분 → 접힌 상태에서도 토글 아이콘 표시, 햄버거(오버레이) 모드
  const showNavCollapseIcons = !(isCollapsed && !isHovered) || isMobile
  const isSemiDark = settings.semiDark
  const currentMode = muiMode === 'system' ? muiSystemMode : muiMode || mode
  const isDark = currentMode === 'dark'

  const scrollMenu = (container, isPerfectScrollbar) => {
    container = isBreakpointReached || !isPerfectScrollbar ? container.target : container

    if (shadowRef && container.scrollTop > 0) {
      // @ts-ignore
      if (!shadowRef.current.classList.contains('scrolled')) {
        // @ts-ignore
        shadowRef.current.classList.add('scrolled')
      }
    } else {
      // @ts-ignore
      shadowRef.current.classList.remove('scrolled')
    }
  }

  useEffect(() => {
    // 축소 모드인 경우
    if (settings.layout === 'collapsed') {
      collapseVerticalNav(true)
    } else {
      collapseVerticalNav(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.layout])

  // auth().menus() 1회 호출 후 Redux + localStorage에 저장, 이후 저장값 재사용 (토큰 있을 때만, 동시 요청 1회만)
  useEffect(() => {
    const token = secureLocalStorage.getItem('token')
    if (!token) return

    if (brandInfosFromStore?.length > 0) return
    if (menusFetchInProgress) return

    menusFetchInProgress = true
    let mounted = true

    api
      .auth()
      .menus()
      .then(res => {
        if (!mounted) return
        const maybeBody = res?.data ?? res
        const raw = maybeBody?.data ?? maybeBody
        if (raw) {
          try {
            const brandInfos = Array.isArray(raw.brandInfos)
              ? raw.brandInfos
              : Array.isArray(raw.brands)
                ? raw.brands
                : []
            dispatch(
              setAgentAuthority({
                ...raw,
                brandInfos
              })
            )
            dispatch(
              setUserDetails({
                workPlaceId: raw.workPlaceId ?? raw.workplaceId ?? raw.workplace?.id ?? '',
                loginId: raw.loginId ?? '',
                name: raw.name ?? '',
                email: raw.email ?? '',
                accountsType: raw.accountsType ?? '',
                accountId: raw.accountId ?? null
              })
            )
          } catch (e) {
            console.log('Navigation: setAgentAuthority failed ->', e)
          }
        }
      })
      .catch(err => {
        if (mounted) console.warn('Navigation: getWorkplaceInfo skipped or failed ->', err?.message ?? err)
      })
      .finally(() => {
        menusFetchInProgress = false
      })

    return () => {
      mounted = false
    }
  }, [dispatch, brandInfosFromStore?.length])

  return (
    // eslint-disable-next-line lines-around-comment
    // Sidebar Vertical Menu
    <VerticalNav
      forceBreakpointReached={isMobile}
      customStyles={navigationCustomStyles(verticalNavOptions, theme)}
      collapsedWidth={71}
      backgroundColor='var(--mui-palette-background-paper)'
      // eslint-disable-next-line lines-around-comment
      // The following condition adds the data-dark attribute to the VerticalNav component
      // when semiDark is enabled and the mode or systemMode is light
      {...(isSemiDark &&
        !isDark && {
          'data-dark': ''
        })}
    >
      {/* Nav Header including Logo & nav toggle icons  */}
      <NavHeader>
        <Link href='/'>
          <Logo />
        </Link>
        {showNavCollapseIcons && (
          <NavCollapseIcons
            lockedIcon={<i className='tabler-circle-dot text-xl' />}
            unlockedIcon={<i className='tabler-circle text-xl' />}
            closeIcon={<i className='tabler-x text-xl' />}
            onClick={() => updateSettings({ layout: !isCollapsed ? 'collapsed' : 'vertical' })}
          />
        )}
      </NavHeader>
      <StyledBoxForShadow ref={shadowRef} />
      <VerticalMenu scrollMenu={scrollMenu} />
      <StyledSelectWrapper className='p-3'>
        <CustomAutocomplete
          options={brandInfosFromStore ?? []}
          getOptionLabel={option => option.name || ''}
          onChange={(event, newValue) => {
            if (newValue && newValue.id) {
              router.push(`/brand?brandId=${newValue.id}`)
            }
          }}
          renderInput={params => <CustomTextField {...params} placeholder='지점명 검색' />}
          disablePortal
          slotProps={{
            paper: {
              sx: {
                marginTop: '8px',
                transform: 'translateY(-20px)',
                '& .MuiList-root': {
                  paddingTop: 0,
                  paddingBottom: 0
                }
              }
            },
            popper: {
              placement: 'top-start',
              modifiers: [
                {
                  name: 'offset',
                  options: {
                    offset: [0, -12]
                  }
                }
              ]
            }
          }}
        />
      </StyledSelectWrapper>
    </VerticalNav>
  )
}

export default Navigation
