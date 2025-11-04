'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid2'
import Typography from '@mui/material/Typography'
import Tab from '@mui/material/Tab'
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Divider from '@mui/material/Divider'

// Component Imports
import Avatar from '@core/components/mui/Avatar'
import Badge from '@core/components/mui/Badge'
import Chip from '@core/components/mui/Chip'
import IconButton from '@core/components/mui/IconButton'
import TextField from '@core/components/mui/TextField'
import Autocomplete from '@core/components/mui/Autocomplete'
import TabList from '@core/components/mui/TabList'

// Custom Component Imports
import { AlertTwc } from '@/components/AlertTwc'
import { CheckboxTwc } from '@/components/Checkbox'
import { PageHeader } from '@/components/HeaderTitle'
import { SearchFilterBox } from '@/components/SearchFilterBox'
import { SelectTwc } from '@/components/SelectTwc'
import TabBox from '@/components/TabBox/TabBox'

const INITIAL_SEARCH_DATA = {
  keyword: '',
  category: '',
  status: ''
}

export default function DesignSystemPage() {
  const [tabValue, setTabValue] = useState('1')
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertTitle, setAlertTitle] = useState('')
  const [alertMessage, setAlertMessage] = useState('')
  const [alertUseCancel, setAlertUseCancel] = useState(false)
  const [checkboxValue, setCheckboxValue] = useState('')
  const [selectValue, setSelectValue] = useState('')
  const [tabBoxValue, setTabBoxValue] = useState('tab1')

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue)
  }

  const handleShowAlert = (title, message, useCancel = false) => {
    setAlertTitle(title)
    setAlertMessage(message)
    setAlertUseCancel(useCancel)
    setAlertOpen(true)
  }

  const handleAlertCallback = buttonName => {
    console.log('Alert button clicked:', buttonName)
    setAlertOpen(false)
  }

  const handleCheckboxCallback = data => {
    // callbackData는 { [listData.id]: value } 형태로 전달됨
    const value = data[checkboxData.id] || ''

    setCheckboxValue(value)
    console.log('Checkbox changed:', data)
  }

  const handleSelectCallback = data => {
    // callbackData는 { [listData.id]: value } 형태로 전달됨
    const value = data[selectData.id] || ''

    setSelectValue(value)
    console.log('Select changed:', data)
  }

  const handleSearchFilterCallback = event => {
    console.log('SearchFilter callback:', event)
  }

  const handleSearch = searchData => {
    console.log('Search executed:', searchData)
  }

  const handleTabBoxCallback = event => {
    setTabBoxValue(event.data)
    console.log('TabBox changed:', event)
  }

  // Checkbox 예제 데이터
  const checkboxData = {
    id: 'status',
    label: '상태',
    data: [
      { id: 'enabled', name: '활성' },
      { id: 'disabled', name: '비활성' }
    ]
  }

  // Select 예제 데이터
  const selectData = {
    id: 'category',
    label: '카테고리',
    data: [
      { id: '1', name: '옵션 1' },
      { id: '2', name: '옵션 2' },
      { id: '3', name: '옵션 3' }
    ]
  }

  // TabBox 예제 데이터
  const tabBoxData = [
    { value: 'tab1', label: '탭 1', icon: 'tabler-home' },
    { value: 'tab2', label: '탭 2', icon: 'tabler-settings' },
    { value: 'tab3', label: '탭 3', icon: 'tabler-user' }
  ]

  // SearchFilterBox 예제 데이터
  const searchFilterData = [
    {
      id: 'keyword',
      type: 'textField',
      label: '키워드',
      data: '검색어를 입력하세요'
    },
    {
      id: 'category',
      type: 'select',
      label: '카테고리',
      data: [
        { id: '1', name: '카테고리 1' },
        { id: '2', name: '카테고리 2' },
        { id: '3', name: '카테고리 3' }
      ],
      useAll: true
    },
    {
      id: 'status',
      type: 'checkbox',
      label: '상태',
      data: [
        { id: 'active', name: '활성' },
        { id: 'inactive', name: '비활성' }
      ]
    }
  ]

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant='h4' sx={{ mb: 4 }}>
        디자인 시스템
      </Typography>
      <Typography variant='body1' sx={{ mb: 4, color: 'text.secondary' }}>
        프로젝트에서 사용하는 재사용 가능한 컴포넌트들의 전시 페이지입니다.
      </Typography>

      {/* Custom Components Section */}
      <Typography variant='h5' sx={{ mb: 3, mt: 6 }}>
        Vuexy 제공 컴포넌트
      </Typography>
      <Divider sx={{ mb: 4 }} />

      <Grid container spacing={4}>
        {/* TextField */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                TextField
              </Typography>
              <Stack spacing={2}>
                <TextField label='기본 입력 필드' placeholder='텍스트를 입력하세요' />
                <TextField label='비활성화' disabled value='비활성화된 필드' />
                <TextField label='에러 상태' error helperText='에러 메시지입니다' />
                <TextField label='작은 크기' size='small' placeholder='small size' />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Button */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                Button
              </Typography>
              <Stack direction='row' flexWrap='wrap' gap={2}>
                <Button variant='contained'>Contained</Button>
                <Button variant='outlined'>Outlined</Button>
                <Button variant='text'>Text</Button>
                <Button variant='tonal'>Tonal</Button>
                <Button variant='contained' disabled>
                  Disabled
                </Button>
                <Button variant='contained' size='small'>
                  Small
                </Button>
                <Button variant='contained' size='large'>
                  Large
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Avatar */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                Avatar
              </Typography>
              <Stack spacing={2} direction='row' alignItems='center' flexWrap='wrap'>
                <Avatar color='primary' skin='filled'>
                  A
                </Avatar>
                <Avatar color='success' skin='filled'>
                  B
                </Avatar>
                <Avatar color='warning' skin='filled'>
                  C
                </Avatar>
                <Avatar color='error' skin='filled'>
                  D
                </Avatar>
                <Avatar color='info' skin='light'>
                  E
                </Avatar>
                <Avatar color='primary' skin='light-static'>
                  F
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Badge */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                Badge
              </Typography>
              <Stack spacing={2} direction='row' alignItems='center' flexWrap='wrap'>
                <Badge badgeContent={4} color='primary'>
                  <Avatar>A</Avatar>
                </Badge>
                <Badge badgeContent={10} color='error'>
                  <Avatar>B</Avatar>
                </Badge>
                <Badge badgeContent={99} color='warning' max={99}>
                  <Avatar>C</Avatar>
                </Badge>
                <Badge badgeContent={4} color='primary' variant='dot'>
                  <Avatar>D</Avatar>
                </Badge>
                <Badge badgeContent={4} color='success' tonal='true'>
                  <Avatar>E</Avatar>
                </Badge>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Chip */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                Chip
              </Typography>
              <Stack gap={2} direction='row' flexWrap='wrap'>
                <Chip label='기본' />
                <Chip label='색상' color='primary' />
                <Chip label='성공' color='success' />
                <Chip label='경고' color='warning' />
                <Chip label='에러' color='error' />
                <Chip label='둥근 모서리' round='true' color='primary' />
                <Chip label='삭제 가능' onDelete={() => {}} />
                <Chip label='작은 크기' size='small' />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* IconButton */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                IconButton
              </Typography>
              <Stack spacing={2} direction='row' flexWrap='wrap'>
                <IconButton>
                  <i className='tabler-home' />
                </IconButton>
                <IconButton color='primary'>
                  <i className='tabler-settings' />
                </IconButton>
                <IconButton color='success' variant='outlined'>
                  <i className='tabler-check' />
                </IconButton>
                <IconButton color='error' variant='tonal'>
                  <i className='tabler-x' />
                </IconButton>
                <IconButton size='small'>
                  <i className='tabler-search' />
                </IconButton>
                <IconButton size='large'>
                  <i className='tabler-user' />
                </IconButton>
                <IconButton disabled>
                  <i className='tabler-lock' />
                </IconButton>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Autocomplete */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                Autocomplete (옵션 검색 가능)
              </Typography>
              <Autocomplete
                options={['옵션 1', '옵션 2', '옵션 3', '옵션 4']}
                renderInput={params => <TextField {...params} label='옵션 선택' />}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* TabList */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                TabList
              </Typography>
              <TabContext value={tabValue}>
                <TabList onChange={handleTabChange} pill='true'>
                  <Tab label='탭 1' value='1' />
                  <Tab label='탭 2' value='2' />
                  <Tab label='탭 3' value='3' />
                </TabList>
                <TabPanel value='1'>탭 1 콘텐츠</TabPanel>
                <TabPanel value='2'>탭 2 콘텐츠</TabPanel>
                <TabPanel value='3'>탭 3 콘텐츠</TabPanel>
              </TabContext>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Custom Components Section */}
      <Typography variant='h5' sx={{ mb: 3, mt: 6 }}>
        커스텀 컴포넌트 (@components)
      </Typography>
      <Divider sx={{ mb: 4 }} />

      <Grid container spacing={4}>
        {/* PageHeader */}
        <Grid size={{ xs: 12 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                PageHeader
              </Typography>
              <Grid container spacing={4}>
                <PageHeader title='페이지 제목' subtitle='페이지 부제목입니다' />
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* CheckboxTwc */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                CheckboxTwc
              </Typography>
              <CheckboxTwc
                listData={checkboxData}
                value={checkboxValue}
                isRow={true}
                callbackData={handleCheckboxCallback}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* SelectTwc */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                SelectTwc
              </Typography>
              <SelectTwc listData={selectData} value={selectValue} useAll={true} callbackData={handleSelectCallback} />
              <Typography variant='caption' sx={{ mt: 2, display: 'block', color: 'text.secondary' }}>
                선택된 값: {selectValue || '없음'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* TabBox */}
        <Grid size={{ xs: 12 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                TabBox
              </Typography>
              <TabBox tabList={tabBoxData} callbackEvent={handleTabBoxCallback} />
              <Typography variant='caption' sx={{ mt: 2, display: 'block', color: 'text.secondary' }}>
                선택된 탭: {tabBoxValue}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* SearchFilterBox */}
        <Grid size={{ xs: 12 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                SearchFilterBox
              </Typography>
              <SearchFilterBox
                searchList={searchFilterData}
                onSearch={handleSearch}
                callbackEvent={handleSearchFilterCallback}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* AlertTwc */}
        <Grid size={{ xs: 12 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 2 }}>
                AlertTwc
              </Typography>
              <Stack direction='row' spacing={2} flexWrap='wrap'>
                <Button variant='contained' onClick={() => handleShowAlert('알림', '확인만 있는 알림입니다.')}>
                  기본 알림
                </Button>
                <Button
                  variant='contained'
                  color='success'
                  onClick={() => handleShowAlert('성공', '성공 메시지입니다.', false)}
                >
                  성공 알림
                </Button>
                <Button
                  variant='contained'
                  color='warning'
                  onClick={() => handleShowAlert('경고', '경고 메시지입니다.', false)}
                >
                  경고 알림
                </Button>
                <Button
                  variant='contained'
                  color='error'
                  onClick={() => handleShowAlert('확인', '취소 버튼이 있는 알림입니다.', true)}
                >
                  취소 포함 알림
                </Button>
              </Stack>
              <AlertTwc
                title={alertTitle}
                message={alertMessage}
                isOpen={alertOpen}
                useCancel={alertUseCancel}
                setButton={{ name: '확인', color: 'primary' }}
                callbackAlertEvent={handleAlertCallback}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
