// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Grid from '@mui/material/Grid'
import Tab from '@mui/material/Tab'
import Box from '@mui/material/Box'
import TabContext from '@mui/lab/TabContext'
import MuiTabList from '@mui/lab/TabList'
import { styled } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'

// ** Styled Components
/**
 * TabList - 커스텀 스타일이 적용된 TabList 컴포넌트
 */
const TabList = styled(MuiTabList)(({ theme }) => ({
  borderBottom: '0 !important',
  '&, & .MuiTabs-scroller': {
    boxSizing: 'content-box',
    padding: theme.spacing(1.25, 1.25, 2),
    margin: `${theme.spacing(-1.25, -1.25, -2)} !important`
  },
  '& .MuiTabs-indicator': {
    display: 'none' // 탭 인디케이터 숨김
  },
  '& .Mui-selected': {
    boxShadow: theme.shadows[2], // 선택된 탭의 그림자
    backgroundColor: theme.palette.primary.main, // 선택된 탭의 배경색
    color: `${theme.palette.common.white} !important` // 선택된 탭의 텍스트 색상
  },
  '& .MuiTab-root': {
    minWidth: 65,
    minHeight: 38,
    lineHeight: 1,
    borderRadius: theme.shape.borderRadius, // 탭의 둥근 모서리
    '&:hover': {
      color: theme.palette.primary.main // 탭 호버 시 색상 변경
    },
    [theme.breakpoints.up('sm')]: {
      minWidth: 130 // 화면 크기가 sm 이상일 때 탭의 최소 너비
    }
  }
}))

/**
 * TabBox - 커스텀 탭 박스 컴포넌트
 *
 * @param {Array} tabList - 탭 데이터 배열 (value, label, icon 포함)
 * @param {function} callbackEvent - 탭 변경 시 호출되는 콜백 함수
 */
const TabBox = props => {
  // ** Props
  const { tabList, callbackEvent } = props

  // ** States
  const [activeTab, setActiveTab] = useState(tabList?.[0]?.value || '') // 현재 활성화된 탭

  // ** Media Query
  const hideText = useMediaQuery(theme => theme.breakpoints.down('sm')) // 화면 크기가 작을 때 텍스트 숨김 여부

  /**
   * 탭 변경 핸들러
   *
   * @param {object} event - 이벤트 객체
   * @param {string} value - 선택된 탭의 값
   */
  const handleChangeTab = (event, value) => {
    setActiveTab(value) // 활성화된 탭 상태 업데이트
    callbackEvent({ callbackType: 'tab', data: value }) // 콜백 함수 호출
  }

  return (
    <TabContext value={activeTab}>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          {/* 커스텀 TabList */}
          <TabList variant='scrollable' scrollButtons='auto' onChange={handleChangeTab}>
            {tabList.map((item, index) => (
              <Tab
                key={index}
                value={item.value} // 탭의 고유 값
                label={
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      ...(!hideText && { '& svg': { mr: 2 } }) // 텍스트가 숨겨지지 않을 때 아이콘 간격 추가
                    }}
                  >
                    {!hideText && item.label} {/* 화면 크기에 따라 텍스트 표시 */}
                    <i className='tabler-chevron-down' style={{ fontSize: '1rem' }} /> {/* 탭 아이콘 */}
                  </Box>
                }
              />
            ))}
          </TabList>
        </Grid>
      </Grid>
    </TabContext>
  )
}

export default TabBox
