'use client'

import { Box, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'

const StyledTabs = styled(Tabs)(() => ({
  borderBottom: 'none',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  overflow: 'visible !important',
  paddingTop: '0px',
  '& .MuiTabs-indicator': {
    display: 'none'
  },
  '& .MuiTabs-flexContainer': {
    gap: '7px',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'visible !important',
    paddingTop: '6px',
    position: 'relative'
  },
  '& .MuiTabs-root': {
    overflow: 'visible !important'
  }
}))

const StyledTab = styled(Tab, {
  shouldForwardProp: prop => prop !== 'hasBadge' && prop !== 'count'
})(({ theme, hasBadge, count }) => ({
  minWidth: '42px !important',
  maxWidth: '42px !important',
  width: '42px !important',
  minHeight: '40px !important',
  height: '40px',
  padding: '0 !important',
  paddingTop: '4px !important',
  borderRadius: '6px',
  textTransform: 'none',
  fontWeight: 500,
  fontSize: '14px',
  color: theme.palette.text.subtitle,
  backgroundColor: theme.palette.secondary.lighterOpacity,
  flexShrink: 0,
  border: 'none !important',
  boxShadow: 'none !important',
  overflow: 'visible !important',
  clipPath: 'none !important',
  transition: 'background-color 0.2s ease',
  '& .MuiButtonBase-root': {
    overflow: 'visible !important',
    clipPath: 'none !important',
    height: 'auto !important',
    minHeight: '40px !important'
  },
  '& .MuiTab-root': {
    overflow: 'visible !important',
    clipPath: 'none !important'
  },

  '&:hover:not(.Mui-selected)': {
    backgroundColor: theme.palette.secondary.lightOpacity,
    color: theme.palette.text.subtitle + ' !important',
    padding: '0 !important',
    paddingTop: '4px !important',
    border: 'none !important',
    boxShadow: 'none !important',
    transform: 'none !important',
    '& .MuiTypography-root': {
      color: theme.palette.text.subtitle + ' !important'
    }
  },

  '&.Mui-selected': {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.text.white,
    '&:hover': {
      backgroundColor: theme.palette.primary.light
    },
    '& .MuiTypography-root': {
      color: theme.palette.text.white + ' !important'
    }
  }
}))

const Badge = styled(Box)(({ theme }) => ({
  position: 'absolute',
  top: '-7px',
  right: '-4px',
  width: '10px',
  height: '10px',
  borderRadius: '50%',
  backgroundColor: theme.palette.error.main,
  zIndex: 10,
  pointerEvents: 'none'
}))

/**
 * StatusTabBox 컴포넌트
 *
 * 상태별 탭을 표시하는 컴포넌트
 * - 각 탭은 라벨과 카운트를 표시
 * - 활성 탭은 빨간색 배경, 비활성 탭은 회색 배경
 * - 알림 배지 표시 가능
 *
 * @param {Array} tabList - 탭 리스트 [{ value, label, count, badge }]
 * @param {string} activeTab - 현재 활성화된 탭의 value
 * @param {Function} onChange - 탭 변경 핸들러 (value) => void
 */
const StatusTabBox = ({ tabList = [], activeTab, onChange }) => {
  const handleTabChange = (event, newValue) => {
    onChange?.(newValue)
  }

  return (
    <StyledTabs value={activeTab} onChange={handleTabChange}>
      {tabList.map(tab => {
        const hasBadge = tab.badge === true

        return (
          <StyledTab
            key={tab.value}
            value={tab.value}
            hasBadge={hasBadge}
            count={tab.count}
            label={
              <Box
                sx={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                  height: '100%',
                  overflow: 'visible'
                }}
              >
                {hasBadge && <Badge />}
                <Typography variant='mini500' sx={{ color: 'inherit' }}>
                  {tab.label}
                </Typography>
                <Typography variant='body2Medium' sx={{ color: 'inherit', marginTop: '-3px' }}>
                  {tab.count ?? 0}
                </Typography>
              </Box>
            }
          />
        )
      })}
    </StyledTabs>
  )
}

export default StatusTabBox
