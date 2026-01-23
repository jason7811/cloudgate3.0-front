import { useState } from 'react'

import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import InputAdornment from '@mui/material/InputAdornment'

import { Button, IconButton } from '@mui/material'

import CustomTextField from '@/@core/components/mui/TextField'
import CustomChip from '../shared/UserCustomChip'
import { COUNSELOR_LIST } from '../shared/mockData'

import AddCounselorDialog from './AddCounselorDialog'

const CounselorCard = ({ counselor, deleteAssignedCounselor }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        py: '10px',
        paddingLeft: '24px',
        paddingRight: '16px'
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <Typography variant='body1Medium' color='text.primary'>
          {counselor.name}
        </Typography>
        <Typography variant='body2' color='text.subtitle'>
          {counselor.email}
        </Typography>
      </Box>
      <IconButton size='small' onClick={() => deleteAssignedCounselor(counselor)}>
        <i className='tabler-trash' style={{ fontSize: '20px', color: 'secondary.main' }} />
      </IconButton>
    </Box>
  )
}

const CounselorInput = ({
  categories,
  selectedCategory,
  onCategorySelect,
  assignedCounselors = [],
  availableAgents = [],
  changeAssignedCounselors,
  deleteAssignedCounselor
}) => {
  // 상위 카테고리인지 확인
  const isParentCategory = selectedCategory?.type === 'parent'
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')

  const filteredCounselors = assignedCounselors.filter(
    counselor =>
      counselor.name.toLowerCase().includes(searchValue.toLowerCase()) ||
      counselor.email.toLowerCase().includes(searchValue.toLowerCase())
  )

  const handleOpenDialog = () => {
    setIsDialogOpen(true)
  }

  const handleCloseDialog = value => {
    if (value) {
      changeAssignedCounselors(value)
    }
    setIsDialogOpen(false)
  }

  return (
    <Grid size={{ xs: 6 }} sx={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%' }}>
      {!isParentCategory && (
        <Grid
          size={12}
          gap={2}
          paddingBottom={4}
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant='h6'>담당 상담사</Typography>
            <CustomChip label={assignedCounselors.length} color='primary.main' />
          </Box>
          <Button variant='tonal' color='primary' size='small' onClick={handleOpenDialog}>
            상담사 추가
          </Button>
        </Grid>
      )}
      <Grid size={12} sx={{ display: 'flex', flexDirection: 'column', gap: 4, minHeight: 0, flex: 1 }}>
        {!isParentCategory && (
          <CustomTextField
            fullWidth
            placeholder='멤버 이름 또는 ID로 검색하세요.'
            value={searchValue}
            onChange={e => setSearchValue(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='tabler-search' />
                </InputAdornment>
              )
            }}
          />
        )}
        <Box
          sx={{
            display: 'flex',
            flex: 1,
            minHeight: 0,
            flexDirection: 'column',
            borderRadius: '6px',
            backgroundColor: 'secondary.lighterOpacity',
            overflowY: 'auto'
          }}
        >
          {filteredCounselors.length > 0 ? (
            filteredCounselors.map(counselor => (
              <CounselorCard
                key={counselor.id}
                counselor={counselor}
                deleteAssignedCounselor={deleteAssignedCounselor}
              />
            ))
          ) : (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                p: 4,
                gap: '10px'
              }}
            >
              {isParentCategory ? (
                <>
                  <i
                    className='tabler-stack-2'
                    style={{ fontSize: '24px', color: 'var(--mui-palette-text-primary)' }}
                  />
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Typography variant='body2' color='text.secondary'>
                      상담사 지정은 하위 분류에만 가능합니다.
                    </Typography>
                  </Box>
                </>
              ) : (
                <>
                  <i
                    className='tabler-mood-empty'
                    style={{ fontSize: '24px', color: 'var(--mui-palette-text-primary)' }}
                  />{' '}
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Typography variant='body2' color='text.secondary'>
                      배분된 상담사가 없습니다.
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      상담사를 추가해 주세요.
                    </Typography>
                  </Box>
                </>
              )}
            </Box>
          )}
        </Box>
      </Grid>
      <AddCounselorDialog
        isOpen={isDialogOpen}
        callbackClose={handleCloseDialog}
        selectedCategory={selectedCategory}
        assignedCounselors={assignedCounselors}
        availableAgents={availableAgents}
      />
    </Grid>
  )
}

export default CounselorInput
