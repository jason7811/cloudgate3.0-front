'use client'

import { useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Grid from '@mui/material/Grid2'
import TextField from '@mui/material/TextField'
import { useForm } from 'react-hook-form'

import Tab from '@mui/material/Tab'
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import CustomTabList from '@core/components/mui/TabList'

const defaultValues = {
  imageDescription: ''
}

export const FileSendDialog = ({ isOpen, onClose }) => {
  const [tabValue, setTabValue] = useState('immediate')

  const { control, handleSubmit, reset } = useForm({
    defaultValues
  })

  const onSubmit = data => {
    console.log(data)
    reset(defaultValues)
    onClose()
  }

  const handleClose = () => {
    reset(defaultValues)
    onClose()
  }

  const handleChange = (event, newValue) => {
    setTabValue(newValue)
  }

  return (
    <Dialog open={isOpen} onClose={onClose} fullWidth PaperProps={{ sx: { width: '720px', maxWidth: '720px' } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 6, paddingBottom: 0 }}>
        <Typography variant='h5'>파일 전송</Typography>
        <IconButton size='small' onClick={onClose}>
          <i className='tabler-x' style={{ fontSize: '24px', color: 'secondary.main' }} />
        </IconButton>
      </Box>
      <TabContext value={tabValue}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <CustomTabList pill='true' value={tabValue} onChange={handleChange} aria-label='파일 전송 탭'>
                <Tab value='immediate' label='즉시 보내기' />
                <Tab value='template' label='이미지 템플릿' />
              </CustomTabList>
              <Box
                sx={{
                  border: 1,
                  borderColor: 'customColors.inputBorder',
                  borderRadius: '6px',
                  width: '100%',
                  minWidth: 0,
                  height: '500px',
                  overflowY: 'auto',
                  overflowX: 'hidden'
                }}
              >
                <TabPanel value='immediate' sx={{ height: '100%', overflow: 'auto', p: 0 }}>
                  <Box sx={{ width: '100%', minWidth: 0, height: '100%', overflow: 'hidden', p: 2 }}>
                    이미지 탭 컨텐츠 (드래그 앤 드롭 또는 선택 영역)
                  </Box>
                </TabPanel>
                <TabPanel value='template' sx={{ height: '100%', overflow: 'auto', p: 0 }}>
                  <Box sx={{ width: '100%', minWidth: 0, height: '100%', overflow: 'hidden', p: 2 }}>
                    파일 탭 컨텐츠 (파일 선택 영역)
                  </Box>
                </TabPanel>
              </Box>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4, mt: 6 }}>
              <Button type='button' variant='tonal' color='secondary' onClick={handleClose} sx={{ width: '100%' }}>
                취소
              </Button>
              <Button type='submit' variant='contained' color='primary' sx={{ width: '100%' }}>
                보내기
              </Button>
            </Box>
          </DialogContent>
        </form>
      </TabContext>
    </Dialog>
  )
}
