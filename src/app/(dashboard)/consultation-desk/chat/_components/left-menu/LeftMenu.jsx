'use client'

import { useState } from 'react'
import { useSelector } from 'react-redux'

import { Box } from '@mui/material'
import Grid from '@mui/material/Grid2'
import Card from '@mui/material/Card'
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import Typography from '@mui/material/Typography'
import StatusTabBox from '@/app/(dashboard)/consultation-desk/chat/_components/left-menu/ui/StatusTabBox'
import { SelectTwc } from '@/components/forms/SelectTwc'
import CustomTextField from '@/@core/components/mui/TextField'
import Button from '@mui/material/Button'
import BrandSelectCustom from './ui/BrandSelectCustom'
import ChatCard from './ui/ChatCard'

const LeftMenu = () => {
  // 지점 선택
  const [branchSelectValue, setBranchSelectValue] = useState('all')

  // 상태 탭
  const [statusTabValue, setStatusTabValue] = useState('all')

  // 검색 필터 선택
  const [searchFilterSelectValue, setSearchFilterSelectValue] = useState('userKey')

  // 검색어 입력
  const [searchValue, setSearchValue] = useState('')

  const brandInfosFromStore = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? null)

  // 지점 선택 옵션
  const branchSelectOptions = [
    { id: 'assigned', name: '할당' },
    { id: 'consulting', name: '상담중' },
    { id: 'pending', name: '보류' },
    { id: 'followup', name: '후처리' },
    { id: 'completed', name: '완료' },
    { id: 'transferred', name: '이관' }
  ]

  // 검색 필터 선택 옵션
  const searchFilterSelectOptions = [
    { id: 'userKey', name: '유저키' },
    { id: 'name', name: '이름' },
    { id: 'content', name: '상담 내용' },
    { id: 'counselor', name: '상담사' },
    { id: 'contact', name: '연락처' }
  ]

  // 상태 탭 리스트
  const statusTabList = [
    { value: 'all', label: '전체', count: 10 },
    { value: 'assigned', label: '할당', count: 0 },
    { value: 'consulting', label: '상담중', count: 1, badge: true },
    { value: 'pending', label: '보류', count: 0 },
    { value: 'followup', label: '후처리', count: 0 },
    { value: 'completed', label: '완료', count: 0 },
    { value: 'transferred', label: '이관', count: 0 }
  ]

  // 지점 선택 변경 핸들러
  const handleBranchSelectChange = data => {
    if (data && data.select) {
      setBranchSelectValue(data.select)
    }
  }

  // 상태 탭 변경 핸들러
  const handleStatusTabChange = newValue => {
    setStatusTabValue(newValue)
  }

  // 검색 필터 선택 변경 핸들러
  const handleSearchFilterSelectChange = data => {
    if (data && data.select) {
      setSearchFilterSelectValue(data.select)
    }
  }

  // 검색어 입력 변경 핸들러
  const handleSearchValueChange = event => {
    setSearchValue(event.target.value)
  }

  // 검색 버튼 클릭 핸들러
  const handleSearchButtonClick = () => {
    console.log(searchValue)
  }

  return (
    <Card sx={{ width: '360px', height: '100%' }}>
      <Grid container>
        <Grid size={12}>
          <Box
            borderBottom={1}
            borderColor='divider'
            sx={{
              width: '100%',
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
              p: '12px',
              py: '16px'
            }}
          >
            <Box sx={{ flexShrink: 0, width: '180px' }}>
              <BrandSelectCustom
                listData={{
                  id: 'select',
                  data: brandInfosFromStore
                }}
                value={branchSelectValue}
                useAll={true}
                callbackData={handleBranchSelectChange}
              />
            </Box>

            <Box
              sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: '4px' }}
            >
              <Button variant='contained' color='success' size='small' sx={{ width: '80px' }}>
                톡상담
              </Button>
              <Button
                color='secondary'
                variant='tonal'
                size='small'
                onClick={handleSearchButtonClick}
                sx={{ minWidth: '30px', width: '30px', height: '30px', p: 0, borderRadius: '6px' }}
              >
                <i className='tabler-clock' style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }} />
              </Button>
              <Button
                color='secondary'
                variant='tonal'
                size='small'
                onClick={handleSearchButtonClick}
                sx={{ minWidth: '30px', width: '30px', height: '30px', p: 0, borderRadius: '6px' }}
              >
                <i className='tabler-dots' style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }} />
              </Button>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <TabContext value={statusTabValue}>
              <Box
                borderBottom={1}
                borderColor='divider'
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  py: '10px',
                  px: '12px',
                  pt: '0px',
                  gap: '10px',
                  overflow: 'visible'
                }}
              >
                <Box sx={{ width: '100%', overflow: 'visible' }}>
                  <StatusTabBox tabList={statusTabList} activeTab={statusTabValue} onChange={handleStatusTabChange} />
                </Box>
                <Box
                  sx={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <Box
                    sx={{
                      flexShrink: 0,
                      '& .MuiInputBase-root': { height: '30px', minHeight: '30px', width: '110px' }
                    }}
                  >
                    <SelectTwc
                      listData={{
                        id: 'select',
                        data: searchFilterSelectOptions
                      }}
                      value={searchFilterSelectValue}
                      callbackData={handleSearchFilterSelectChange}
                    />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0, '& .MuiInputBase-root': { height: '30px', minHeight: '30px' } }}>
                    <CustomTextField
                      placeholder='검색어 입력'
                      value={searchValue}
                      onChange={handleSearchValueChange}
                      fullWidth
                    />
                  </Box>
                  <Button
                    color='secondary'
                    variant='outlined'
                    size='small'
                    onClick={handleSearchButtonClick}
                    sx={{ minWidth: '30px', width: '30px', height: '30px', p: 0, borderRadius: '6px' }}
                  >
                    <i
                      className='tabler-refresh'
                      style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }}
                    />
                  </Button>
                </Box>
              </Box>
              <TabPanel value='all'>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px', pt: '10px', px: '12px' }}>
                  <ChatCard />
                </Box>
              </TabPanel>
              <TabPanel value='assigned'>
                <Typography>할당 컨텐츠</Typography>
              </TabPanel>
              <TabPanel value='consulting'>
                <Typography>상담중 컨텐츠</Typography>
              </TabPanel>
              <TabPanel value='pending'>
                <Typography>보류 컨텐츠</Typography>
              </TabPanel>
              <TabPanel value='followup'>
                <Typography>후처리 컨텐츠</Typography>
              </TabPanel>
              <TabPanel value='completed'>
                <Typography>완료 컨텐츠</Typography>
              </TabPanel>
              <TabPanel value='transferred'>
                <Typography>이관 컨텐츠</Typography>
              </TabPanel>
            </TabContext>
          </Box>
        </Grid>
      </Grid>
    </Card>
  )
}

export default LeftMenu
