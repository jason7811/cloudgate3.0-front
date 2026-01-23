'use client'

// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Grid from '@mui/material/Grid2'
import Tab from '@mui/material/Tab'
import Box from '@mui/material/Box'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import TabContext from '@mui/lab/TabContext'
import MuiTabList from '@mui/lab/TabList'
import { styled } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'

// ** Styled Components
const TabList = styled(MuiTabList)(({ theme }) => ({
  borderBottom: '0 !important',
  '& .MuiTabs-scroller': {
    boxSizing: 'border-box',
    width: 'fit-content',
    maxWidth: '100%',
    padding: theme.spacing(1.25, 1.25, 2),
    margin: `${theme.spacing(-1.25, -1.25, -2)} !important`
  },
  '& .MuiTabs-flexContainer': {
    gap: theme.spacing(1) // 탭들 사이의 간격 추가
  },
  '& .MuiTabs-indicator': {
    display: 'none'
  },
  '& .Mui-selected': {
    boxShadow: theme.shadows[2],
    backgroundColor: theme.palette.primary.main,
    color: `${theme.palette.common.white} !important`,
    '&:hover': {
      paddingBlockEnd: `${theme.spacing(2)} !important`,
      borderBlockEnd: 'none !important'
    }
  },
  '& .MuiTab-root': {
    minHeight: 38,
    padding: theme.spacing(2, 5),
    borderRadius: 'var(--mui-shape-borderRadius)',
    borderBlockEnd: 'none !important',
    '&:hover:not(.Mui-selected)': {
      backgroundColor: 'var(--mui-palette-primary-lightOpacity)',
      color: 'var(--mui-palette-primary-main)',
      boxShadow: 'none',
      paddingBlockEnd: `${theme.spacing(2)} !important`,
      borderBlockEnd: 'none !important'
    }
  }
}))

/**
 * TabBox 컴포넌트
 *
 * 기능:
 * 1. children이 있는 탭을 클릭하면 드롭다운 메뉴가 표시됩니다
 * 2. 드롭다운에서 상세 메뉴를 선택할 수 있습니다
 * 3. 상세 메뉴 선택 시 탭의 텍스트(label)는 변경하지 않고, value만 변경됩니다
 * 4. 드롭다운이 열릴 때 해당 탭이 선택된 UI로 표시됩니다
 * 5. 드롭다운 메뉴의 가로 크기는 260px로 고정됩니다
 */
const TabBox = props => {
  const { tabList = [], callbackEvent, activeTab: externalActiveTab, sx } = props

  // 현재 활성화된 탭의 value (children의 value일 수도 있음)
  // externalActiveTab이 제공되면 외부에서 제어, 그렇지 않으면 내부 상태 사용
  const [internalActiveTab, setInternalActiveTab] = useState(tabList?.[0]?.value || '')
  const activeTab = externalActiveTab !== undefined ? externalActiveTab : internalActiveTab

  // 드롭다운 메뉴의 anchor 요소 (드롭다운 위치 결정)
  const [menuAnchor, setMenuAnchor] = useState(null)

  // 드롭다운이 열린 탭의 인덱스 (드롭다운이 열려있는 탭 추적)
  const [selectedTabIndex, setSelectedTabIndex] = useState(null)

  const hideText = useMediaQuery(theme => theme.breakpoints.down('sm'))

  /**
   * TabList의 onChange 핸들러
   * - children이 없는 일반 탭인 경우: 바로 탭 변경
   * - children이 있는 탭인 경우: handleTabClick에서 드롭다운 처리
   */
  const handleChangeTab = (event, value) => {
    const selectedTab = tabList.find(tab => tab?.value === value)

    // children이 없는 일반 탭인 경우만 바로 변경
    if (!selectedTab?.children || selectedTab.children.length === 0) {
      if (externalActiveTab === undefined) {
        setInternalActiveTab(value)
      }

      callbackEvent?.({ callbackType: 'tab', data: value })
    }
  }

  /**
   * Tab 클릭 핸들러
   * - children이 있는 탭을 클릭하면 드롭다운 메뉴를 표시합니다
   * - 클릭된 Tab 요소를 anchor로 사용하여 드롭다운 위치를 결정합니다
   */
  const handleTabClick = (event, index, item) => {
    // children이 있는 탭인 경우 드롭다운 메뉴 표시
    if (item?.children && item.children.length > 0) {
      event.preventDefault()
      event.stopPropagation()

      // 클릭된 Tab 요소를 anchor로 사용 (드롭다운이 이 위치에서 열림)
      setMenuAnchor(event.currentTarget)
      setSelectedTabIndex(index)
    }
  }

  /**
   * 드롭다운 메뉴 닫기 핸들러
   */
  const handleMenuClose = () => {
    setMenuAnchor(null)
    setSelectedTabIndex(null)
  }

  /**
   * 드롭다운 메뉴 아이템 클릭 핸들러
   * - 상세 메뉴를 선택하면 해당 children의 value로 탭을 변경합니다
   * - 중요: 탭의 텍스트(label)는 변경하지 않고, value만 변경됩니다
   */
  const handleMenuItemClick = childValue => {
    // children의 value로 탭 변경 (탭 label은 변경하지 않음)
    if (externalActiveTab === undefined) {
      setInternalActiveTab(childValue)
    }

    callbackEvent?.({ callbackType: 'tab', data: childValue })
    handleMenuClose()
  }

  // 드롭다운이 열린 탭 정보
  const selectedTab = selectedTabIndex !== null && tabList[selectedTabIndex] ? tabList[selectedTabIndex] : null

  /**
   * TabContext의 value 계산
   *
   * TabContext는 TabList와 동기화되어야 하므로:
   * 1. 드롭다운이 열려있는 경우: 해당 부모 탭의 value 사용 (드롭다운이 열린 탭을 선택된 UI로 표시)
   * 2. activeTab이 children의 value인 경우: 부모 탭의 value 사용 (children 선택 시 부모 탭이 활성화되어 보임)
   * 3. 그 외: activeTab 그대로 사용
   */
  const tabContextValue = (() => {
    // 드롭다운이 열려있는 경우 해당 탭의 value 사용 (드롭다운이 열린 탭을 선택된 UI로 표시)
    if (selectedTabIndex !== null && tabList[selectedTabIndex]) {
      return tabList[selectedTabIndex].value
    }

    // activeTab이 children의 value인 경우 부모 탭의 value 사용
    const parentTab = tabList.find(tab => tab?.children?.some(child => child.value === activeTab))

    return parentTab ? parentTab.value : activeTab
  })()

  return (
    <TabContext value={tabContextValue}>
      <Grid container spacing={6} sx={sx}>
        <Grid size={{ xs: 12 }}>
          <TabList variant='scrollable' scrollButtons='auto' onChange={handleChangeTab}>
            {tabList.map((item, index) => {
              // 현재 활성화된 탭이 이 탭의 children 중 하나인지 확인
              // (children의 value가 선택된 경우 부모 탭도 활성화되어 보임)
              const isChildActive = item.children?.some(child => child.value === activeTab)

              // 드롭다운이 열려있는 경우도 활성화 상태로 표시
              // (드롭다운이 열리면 해당 탭이 선택된 UI로 표시됨)
              const isMenuOpen = selectedTabIndex === index

              // 탭이 활성화되어 있는지 확인
              // - 탭 자체의 value가 activeTab인 경우
              // - 이 탭의 children 중 하나가 activeTab인 경우
              // - 이 탭의 드롭다운이 열려있는 경우
              const isActive = item.value === activeTab || isChildActive || isMenuOpen

              return (
                <Tab
                  key={index}
                  value={item.value}
                  selected={isActive}
                  onClick={e => handleTabClick(e, index, item)}
                  label={
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        ...(!hideText && {
                          '& svg, & i': {
                            marginLeft: '4px'
                          }
                        })
                      }}
                    >
                      {!hideText && item.label}
                      {/* children이 있는 탭에는 드롭다운 아이콘 표시 */}
                      {item.children && item.children.length > 0 && (
                        <i className='tabler-chevron-down' style={{ fontSize: '1rem' }} />
                      )}
                    </Box>
                  }
                />
              )
            })}
          </TabList>
        </Grid>
      </Grid>

      {/* 
        드롭다운 메뉴
        - children이 있는 탭을 클릭하면 이 메뉴가 표시됩니다
        - 가로 크기는 260px로 고정됩니다
      */}
      {selectedTab && selectedTab.children && (
        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={handleMenuClose}
          MenuListProps={{
            'aria-labelledby': 'tab-menu',
            autoFocus: false,
            sx: {
              width: '260px' // 드롭다운 메뉴 가로 크기 고정
            }
          }}
          autoFocus={false}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left'
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'left'
          }}
        >
          {/* 드롭다운 메뉴 아이템들 */}
          {selectedTab.children.map((child, childIndex) => (
            <MenuItem
              key={childIndex}
              onClick={() => handleMenuItemClick(child.value)}
              selected={activeTab === child.value} // 현재 선택된 children 아이템 표시
            >
              {child.label}
            </MenuItem>
          ))}
        </Menu>
      )}
    </TabContext>
  )
}

export default TabBox
