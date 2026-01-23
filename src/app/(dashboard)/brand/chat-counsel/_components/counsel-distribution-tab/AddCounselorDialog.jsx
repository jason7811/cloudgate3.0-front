import { useState, useEffect } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Fade from '@mui/material/Fade'

import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import InputAdornment from '@mui/material/InputAdornment'

import IconButton from '@mui/material/IconButton'

import CustomTextField from '@/@core/components/mui/TextField'
import CustomChip from '../shared/UserCustomChip'

import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import { COUNSELOR_LIST } from '../shared/mockData'

const CounselorCard = ({ counselor, onRemove, onAdd }) => {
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
      {onAdd && (
        <IconButton
          size='small'
          onClick={e => {
            e.stopPropagation()
            onAdd(counselor)
          }}
        >
          <i className='tabler-plus' style={{ fontSize: '20px', color: 'primary.main' }} />
        </IconButton>
      )}
      {onRemove && (
        <IconButton
          size='small'
          onClick={e => {
            e.stopPropagation()
            onRemove(counselor.id)
          }}
        >
          <i className='tabler-trash' style={{ fontSize: '20px', color: 'secondary.main' }} />
        </IconButton>
      )}
    </Box>
  )
}

const CounselorPanel = ({
  title,
  counselors,
  searchValue,
  onSearchChange,
  onCounselorClick,
  showRemoveButton = false,
  showAddButton = false
}) => {
  const filteredCounselors = searchValue
    ? counselors.filter(
        counselor =>
          counselor.name.toLowerCase().includes(searchValue.toLowerCase()) ||
          counselor.email.toLowerCase().includes(searchValue.toLowerCase()) ||
          counselor.id.toLowerCase().includes(searchValue.toLowerCase())
      )
    : counselors

  return (
    <Box sx={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', paddingTop: '0px' }}>
      <Grid
        size={12}
        gap={2}
        paddingBottom={4}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant='h6'>{title}</Typography>
          <CustomChip label={counselors.length} color='primary.main' />
        </Box>
      </Grid>
      <Grid size={12} sx={{ display: 'flex', flexDirection: 'column', gap: 4, minHeight: 0, flex: 1 }}>
        <CustomTextField
          fullWidth
          placeholder='멤버 이름 또는 ID로 검색하세요.'
          value={searchValue}
          onChange={e => onSearchChange(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <i className='tabler-search' />
              </InputAdornment>
            )
          }}
        />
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
                onAdd={showAddButton ? onCounselorClick : undefined}
                onRemove={showRemoveButton ? onCounselorClick : undefined}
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
              <i className='tabler-mood-empty' style={{ fontSize: '24px', color: 'var(--mui-palette-text-primary)' }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Typography variant='body2' color='text.secondary'>
                  {showRemoveButton ? '배분된 상담사가 없습니다.' : '상담사가 없습니다.'}
                </Typography>
                {showRemoveButton && (
                  <Typography variant='body2' color='text.secondary'>
                    상담사를 추가해 주세요.
                  </Typography>
                )}
              </Box>
            </Box>
          )}
        </Box>
      </Grid>
    </Box>
  )
}

const AddCounselorDialog = ({
  isOpen,
  callbackClose,
  selectedCategory,
  assignedCounselors = [],
  availableAgents = []
}) => {
  const [leftSearchValue, setLeftSearchValue] = useState('')
  const [rightSearchValue, setRightSearchValue] = useState('')
  const [selectedCounselors, setSelectedCounselors] = useState([...assignedCounselors])

  // 전체 상담사 중 이미 선택된 상담사 제외
  const availableCounselors = availableAgents.filter(
    counselor => !selectedCounselors.some(selected => selected.id === counselor.id)
  )

  const filteredAvailableCounselors = availableCounselors.filter(
    counselor =>
      counselor.name.toLowerCase().includes(leftSearchValue.toLowerCase()) ||
      counselor.email.toLowerCase().includes(leftSearchValue.toLowerCase())
  )

  const filteredSelectedCounselors = selectedCounselors.filter(
    counselor =>
      counselor.name.toLowerCase().includes(rightSearchValue.toLowerCase()) ||
      counselor.email.toLowerCase().includes(rightSearchValue.toLowerCase())
  )

  const handleAddCounselor = counselor => {
    setSelectedCounselors(prev => [...prev, counselor])
  }

  const handleRemoveCounselor = counselorId => {
    setSelectedCounselors(prev => prev.filter(counselor => counselor.id !== counselorId))
  }

  const handleSave = () => {
    callbackClose({ categoryId: selectedCategory.data.id, agentIds: selectedCounselors.map(c => c.id) })
  }

  const handleClose = () => {
    setLeftSearchValue('')
    setRightSearchValue('')
    setSelectedCounselors([...assignedCounselors])
    callbackClose()
  }

  // 다이얼로그가 열릴 때마다 assignedCounselors로 초기화
  useEffect(() => {
    if (isOpen) {
      setSelectedCounselors([...assignedCounselors])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  return (
    <Dialog maxWidth='md' fullWidth open={isOpen} onClose={handleClose} TransitionComponent={Fade}>
      <CustomDialogTitle title='담당 상담사 추가' subtitle='추가할 상담사를 선택하세요.' />
      <DialogContent sx={{ p: 0, height: '600px' }}>
        <Grid container sx={{ height: '100%', px: 4 }}>
          {/* 왼쪽: 전체 상담사 리스트 */}
          <Grid
            size={6}
            sx={{
              height: '100%'
            }}
          >
            <CounselorPanel
              title='전체 상담사'
              counselors={filteredAvailableCounselors}
              searchValue={leftSearchValue}
              onSearchChange={setLeftSearchValue}
              onCounselorClick={handleAddCounselor}
              showAddButton={true}
            />
          </Grid>
          {/* 오른쪽: 선택된 상담사 리스트 */}
          <Grid size={6} sx={{ height: '100%' }}>
            <CounselorPanel
              title='담당 상담사'
              counselors={filteredSelectedCounselors}
              searchValue={rightSearchValue}
              onSearchChange={setRightSearchValue}
              onCounselorClick={handleRemoveCounselor}
              showRemoveButton={true}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', px: 6, pb: 6 }}>
        <Button variant='tonal' color='secondary' onClick={handleClose}>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={handleSave}>
          확인
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AddCounselorDialog
